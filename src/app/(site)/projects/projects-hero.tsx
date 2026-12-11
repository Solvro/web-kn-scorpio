"use client";

import { motion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { useRef } from "react";

import { FullBleedSection } from "@/components/full-bleed-section";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import type { ProjectsPageContent } from "@/lib/api/projects-page";
import type { Rover } from "@/lib/api/rovers";
import { cmsImageLoader } from "@/lib/cms-image";
import { highlightedWords, wordText } from "@/lib/highlight";
import { cn } from "@/lib/utils";

import { HeroStats } from "./hero-stats";
import type { HeroStat } from "./hero-stats";
import { RoverStrip } from "./rover-strip";

/**
 * Full-bleed field photo with the copy on the right: the photo has the rover on
 * its left, so the text sits over open sky and ground instead of the machine.
 */
export function ProjectsHero({
  hero,
  rovers,
  stats,
}: {
  hero: ProjectsPageContent["hero"];
  /** Current rovers, shown as quick links under the photo. */
  rovers: Rover[];
  /** Counts shown under the intro. */
  stats: HeroStat[];
}) {
  const words = highlightedWords(hero.title);
  const reference = useRef<HTMLElement>(null);
  const reduce = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({
    target: reference,
    offset: ["start start", "end start"],
  });
  // Same depth cue as the other page heroes: the photo drifts as the visitor scrolls on.
  const imageScale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "10%"]);
  const photo = hero.image;

  return (
    <>
      <FullBleedSection
        ref={reference}
        className={cn(
          photo == null ? "pt-14 lg:pt-20" : "-mt-16 h-[88dvh] min-h-[640px]",
        )}
      >
        {photo == null ? null : (
          <div className="motion-safe:animate-clip-reveal absolute inset-0">
            <motion.div
              className="absolute inset-0"
              style={reduce ? undefined : { scale: imageScale, y: imageY }}
            >
              <div className="motion-safe:animate-zoom-out absolute inset-0">
                <Image
                  loader={cmsImageLoader}
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  preload
                  fetchPriority="high"
                  sizes="100vw"
                  className="object-cover object-[30%_50%]"
                />
              </div>
            </motion.div>
            {/* Scrims: from the bottom everywhere, from the right where the copy sits on desktop */}
            <div className="from-background via-background/60 absolute inset-0 bg-linear-to-t via-35% to-transparent" />
            <div className="from-background/80 absolute inset-0 hidden bg-linear-to-l via-transparent to-transparent md:block" />
          </div>
        )}

        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-14 sm:px-6 md:pb-20">
          <div className={cn("max-w-xl", photo != null && "md:ml-auto")}>
            <h1 className="text-foreground text-5xl leading-[1.05] font-bold tracking-tighter text-balance sm:text-6xl lg:text-7xl">
              {words.map((word, index) => (
                <span
                  key={`${String(index)}-${wordText(word)}`}
                  className="inline-block overflow-hidden pr-[0.22em] pb-1 align-bottom"
                >
                  <span
                    style={{
                      animationDelay: `${String(0.35 + index * 0.08)}s`,
                    }}
                    className="motion-safe:animate-rise-in inline-block"
                  >
                    {word.parts.map((part, partIndex) => (
                      <span
                        key={`${String(partIndex)}-${part.text}`}
                        className={
                          part.highlighted ? "text-primary" : undefined
                        }
                      >
                        {part.text}
                      </span>
                    ))}
                  </span>
                </span>
              ))}
            </h1>

            {hero.intro == null ? null : (
              <p
                style={{ animationDelay: "0.7s" }}
                className="text-foreground/80 motion-safe:animate-fade-up mt-6 text-base leading-relaxed sm:text-lg"
              >
                {hero.intro}
              </p>
            )}

            <HeroStats stats={stats} />
          </div>
        </div>
      </FullBleedSection>

      <div className="px-4 sm:px-6">
        <RoverStrip rovers={rovers} />
      </div>
    </>
  );
}
