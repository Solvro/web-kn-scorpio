"use client";

import { motion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { useRef } from "react";

import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { cmsImageLoader } from "@/lib/cms-image";
import type { CmsImage } from "@/lib/cms-image";
import { cn } from "@/lib/utils";

/**
 * Project picture. Cut-outs (transparent PNG) are contained on a soft glow,
 * photos are cropped to fill. Put `group` on a parent to zoom it on hover.
 * Logos and graphics (`logo`) are shown whole on the light plate, like partner logos.
 * `parallax` makes the picture drift slowly while the page scrolls.
 */
export function ProjectImage({
  image,
  cutout = false,
  logo = false,
  sizes,
  priority = false,
  parallax = false,
  className,
}: {
  image: CmsImage | null;
  cutout?: boolean;
  logo?: boolean;
  sizes: string;
  priority?: boolean;
  parallax?: boolean;
  className?: string;
}) {
  const reference = useRef<HTMLDivElement>(null);
  const reduce = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({
    target: reference,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["6%", "-6%"]);
  const animated = parallax && !reduce;
  // A cut-out floats on its glow: nothing to hide at the edges, so it is neither
  // oversized nor clipped (that cropped the wheels and masts of the rovers).
  const floating = cutout && image != null && !logo;

  return (
    <div
      ref={reference}
      className={cn(
        "relative rounded-lg",
        !floating && "overflow-hidden",
        image == null
          ? "from-primary/90 to-secondary bg-linear-to-br"
          : logo
            ? "bg-plate"
            : cutout
              ? "bg-[radial-gradient(circle_at_60%_55%,var(--accent),transparent_70%)]"
              : "bg-muted",
        className,
      )}
    >
      {image == null ? null : (
        <motion.div
          // Photos are slightly oversized while drifting, so the edges never show a gap
          className={cn(
            "absolute transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100",
            animated && !floating ? "-inset-[8%]" : "inset-0",
          )}
          style={animated ? { y } : undefined}
        >
          <Image
            loader={cmsImageLoader}
            src={image.src}
            alt={image.alt}
            fill
            sizes={sizes}
            preload={priority}
            fetchPriority={priority ? "high" : undefined}
            className={
              logo
                ? "object-contain p-[8%]"
                : cutout
                  ? "object-contain p-6"
                  : "object-cover"
            }
          />
        </motion.div>
      )}
    </div>
  );
}
