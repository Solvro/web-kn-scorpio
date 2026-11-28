"use client";

import { ArrowRightIcon } from "@phosphor-icons/react/ssr";
import type { Route } from "next";
import Image from "next/image";
import Link from "next/link";

import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import type { ProjectsSectionCopy } from "@/lib/api/projects-page";
import type { Rover } from "@/lib/api/rovers";
import { cmsImageLoader } from "@/lib/cms-image";

import { roverAnchor } from "./rover-strip";
import { SectionHeader } from "./section-header";

const HEADING_ID = "archiwum-lazikow";

/**
 * Older rover generations as a compact, table-like list: drawing, year, name,
 * one line of what changed. Each row and the closing button lead to the archive
 * page, where every generation is described in full.
 */
export function ArchiveSection({
  copy,
  rovers,
}: {
  copy: ProjectsSectionCopy;
  rovers: Rover[];
}) {
  if (rovers.length === 0) {
    return null;
  }

  return (
    <section
      id="archiwum"
      aria-labelledby={copy.title == null ? undefined : HEADING_ID}
      className="border-border scroll-mt-20 border-t px-4 py-20 sm:px-6 lg:py-24"
    >
      <SectionHeader
        id={HEADING_ID}
        title={copy.title}
        intro={copy.intro}
        size="small"
      />
      <Reveal className="mt-10">
        <ol className="border-border border-t">
          {rovers.map((rover) => (
            <li key={rover.id} className="border-border border-b">
              <Link
                href={`/projects/archive#${roverAnchor(rover.slug)}` as Route}
                className="group hover:bg-accent/30 focus-visible:bg-accent/30 grid grid-cols-[5rem_minmax(0,1fr)] items-center gap-x-4 px-2 py-4 transition-colors duration-300 outline-none sm:grid-cols-[7rem_4rem_minmax(0,1fr)] sm:gap-x-6 lg:grid-cols-[8rem_4rem_minmax(0,1fr)_minmax(0,1.4fr)]"
              >
                <div className="relative aspect-[4/3]">
                  <Image
                    loader={cmsImageLoader}
                    src={rover.image.src}
                    alt={rover.image.alt}
                    fill
                    sizes="128px"
                    className="ease-out-expo object-contain transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                </div>
                <p className="text-muted-foreground hidden font-mono text-sm tabular-nums sm:block">
                  {rover.year}
                </p>
                <div className="min-w-0">
                  <h3 className="text-foreground text-lg font-semibold tracking-tight">
                    {rover.name}
                    {rover.year == null ? null : (
                      <span className="text-muted-foreground ml-2 font-mono text-xs font-normal sm:hidden">
                        {rover.year}
                      </span>
                    )}
                  </h3>
                  <p className="text-muted-foreground mt-0.5 text-sm text-pretty">
                    {rover.highlight}
                  </p>
                </div>
                <p className="text-muted-foreground/80 hidden text-sm leading-relaxed text-pretty lg:block">
                  {rover.description}
                </p>
              </Link>
            </li>
          ))}
        </ol>
      </Reveal>
      <Reveal className="mt-10">
        <Button
          size="lg"
          variant="outline"
          className="h-12 gap-2 px-6 text-base active:scale-[0.98]"
          nativeButton={false}
          render={
            <Link href="/projects/archive">
              Zobacz archiwum łazików
              <ArrowRightIcon
                weight="bold"
                className="transition-transform group-hover/button:translate-x-1 motion-reduce:transition-none"
              />
            </Link>
          }
        />
      </Reveal>
    </section>
  );
}
