/** Thrown when the backend cannot be reached or answers with a server error. */
export class BackendUnavailableError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "BackendUnavailableError";
  }
}

const REQUEST_TIMEOUT_MS = 5000;

/**
 * Fetch from the backend. Network failures, timeouts and 5xx responses become a
 * BackendUnavailableError, so the nearest error boundary (app/error.tsx) shows the
 * "site unavailable" screen. Replace CMS_URL with the env var you already use.
 */
export async function cmsFetch(
  path: string,
  init?: RequestInit & {
    next?: { revalidate?: number | false; tags?: string[] };
  },
): Promise<Response> {
  const base = process.env.CMS_URL;
  if (base == null || base === "") {
    throw new BackendUnavailableError("CMS_URL is not configured");
  }

  let response: Response;
  try {
    response = await fetch(`${base}${path}`, {
      ...init,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    throw new BackendUnavailableError(`Backend request failed: ${path}`, {
      cause: error,
    });
  }

  if (response.status >= 500) {
    throw new BackendUnavailableError(
      `Backend responded with ${String(response.status)}: ${path}`,
    );
  }
  return response;
}
