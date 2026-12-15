import { parseHighlights } from "@/lib/highlight";

const MAX_LENGTH = 160;

/**
 * Meta description from CMS copy (usually a page's intro), so the text lives in one
 * place: highlight markers removed, whitespace collapsed, cut at a word near 160
 * characters. Falls back to `fallback` when the CMS has nothing.
 */
export function metaDescription(
  text: string | null | undefined,
  fallback: string,
): string {
  const plain = parseHighlights(text ?? "")
    .map((segment) => segment.text)
    .join("")
    .replaceAll(/\s+/g, " ")
    .trim();
  if (plain === "") {
    return fallback;
  }
  if (plain.length <= MAX_LENGTH) {
    return plain;
  }
  const cut = plain.slice(0, MAX_LENGTH - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 80 ? cut.slice(0, lastSpace) : cut).replace(/[\s,.;:–-]+$/, "")}…`;
}
