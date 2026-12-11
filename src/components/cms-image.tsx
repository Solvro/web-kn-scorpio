"use client";

import Image from "next/image";
import type { ImageProps } from "next/image";

import { cmsImageLoader } from "@/lib/cms-image";

/**
 * next/image with the Directus loader, for Server Components: a loader is a function,
 * so it can't be passed from a Server Component to next/image directly.
 */
export function CmsImage({ alt, ...props }: Omit<ImageProps, "loader">) {
  return <Image {...props} alt={alt} loader={cmsImageLoader} />;
}
