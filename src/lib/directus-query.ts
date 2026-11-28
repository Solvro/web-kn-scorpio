import { PHASE_PRODUCTION_BUILD } from "next/constants";

import { logDirectusError } from "@/lib/directus";

/** Thrown when Directus cannot be reached or answers with a server error (5xx). */
export class BackendUnavailableError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "BackendUnavailableError";
  }
}

/**
 * Tells "Directus is down" apart from "this request was refused" (403, 404, bad field...).
 * - The Directus SDK throws a plain object `{ errors, response }` for non-2xx answers.
 * - Network failures and timeouts surface as TypeError ("fetch failed") or AbortError/TimeoutError.
 */
function isBackendDown(error: unknown): boolean {
  if (typeof error === "object" && error !== null && "response" in error) {
    const { response } = error;
    if (response instanceof Response) {
      return response.status >= 500;
    }
  }
  if (error instanceof TypeError) {
    return true;
  }
  return (
    error instanceof DOMException &&
    (error.name === "TimeoutError" || error.name === "AbortError")
  );
}

/**
 * True while `next build` prerenders pages. CI builds without a CMS, so pages are
 * built from fallbacks there and filled in by `revalidate` once the site runs.
 */
function isBuildPhase(): boolean {
  return process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD;
}

/**
 * Wraps a Directus request.
 * - Backend down  -> throws BackendUnavailableError, so app/error.tsx shows the "site unavailable" screen.
 * - Other errors  -> logged, `fallback` returned (same behaviour as before).
 * - During `next build` a down backend is treated like other errors, so the build
 *   never depends on the CMS being reachable.
 * Pass `{ critical: false }` for optional data (e.g. in the navbar) that must never take the page down.
 */
export async function directusQuery<T>(
  collection: string,
  request: () => Promise<T>,
  fallback: T,
  options: { critical?: boolean } = {},
): Promise<T> {
  const { critical = true } = options;
  try {
    return await request();
  } catch (error) {
    if (critical && !isBuildPhase() && isBackendDown(error)) {
      throw new BackendUnavailableError(
        `Directus is unavailable (${collection})`,
        { cause: error },
      );
    }
    logDirectusError(collection, error);
    return fallback;
  }
}

/**
 * For requests where "nothing found" and "request failed" must stay different things
 * (e.g. a single article: null means 404). Backend down -> BackendUnavailableError,
 * any other error -> logged and rethrown unchanged.
 */
export async function directusQueryOrThrow<T>(
  collection: string,
  request: () => Promise<T>,
): Promise<T> {
  try {
    return await request();
  } catch (error) {
    if (isBackendDown(error)) {
      throw new BackendUnavailableError(
        `Directus is unavailable (${collection})`,
        { cause: error },
      );
    }
    logDirectusError(collection, error);
    throw error;
  }
}
