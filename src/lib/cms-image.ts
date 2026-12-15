import type { ImageLoaderProps } from "next/image";

import { cleanText } from "@/lib/api/text";
import { directusUrl } from "@/lib/directus-url";

/** File fields to request from Directus for any image field. */
export function fileFields(field: string) {
  return [
    `${field}.id`,
    `${field}.width`,
    `${field}.height`,
    `${field}.description`,
  ];
}

export interface CmsFile {
  id: string;
  width: number | null;
  height: number | null;
  /** The file's own description in the Directus library: the default alt text wherever it is used. */
  description?: string | null;
}

export interface CmsImage {
  src: string;
  width: number;
  height: number;
  alt: string;
}

/**
 * Alt text, in order: the alt typed where the image is used (an override), the file's
 * description in the library, then `fallbackAlt`.
 */
export function toCmsImage(
  file: CmsFile | null | undefined,
  alt: string | null | undefined,
  fallbackAlt?: string | null,
): CmsImage | null {
  if (file == null) {
    return null;
  }
  return {
    src: `${directusUrl}/assets/${file.id}`,
    width: file.width ?? 1600,
    height: file.height ?? 1067,
    alt:
      cleanText(alt) ??
      cleanText(file.description) ??
      cleanText(fallbackAlt) ??
      "",
  };
}

/**
 * next/image loader for CMS images: Directus resizes them, so they skip the Next optimizer.
 * Directus renders each width the first time it is requested and caches the result.
 * - WebP, not format=auto: auto picks AVIF, which Directus encodes 8-15x slower (a cold
 *   homepage took ~75 s vs ~4 s) and which comes out larger at this quality.
 * - withoutEnlargement: never upscale past the original, srcset goes up to 2560 px.
 */
export function cmsImageLoader({ src, width, quality }: ImageLoaderProps) {
  return `${src}?width=${String(width)}&quality=${String(quality ?? 75)}&format=webp&withoutEnlargement=true`;
}
