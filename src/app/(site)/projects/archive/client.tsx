"use client";

import { ArrowLeftIcon } from "@phosphor-icons/react/ssr";
import Image from "next/image";
import Link from "next/link";

import { roverAnchor } from "@/app/(site)/projects/rover-strip";
import { HighlightedText } from "@/components/highlighted-text";
import { Reveal } from "@/components/reveal";
import { SmoothScrollLink } from "@/components/smooth-scroll-link";
import type { ProjectsSectionCopy } from "@/lib/api/projects-page";
import type { Rover } from "@/lib/api/rovers";
import { cmsImageLoader } from "@/lib/cms-image";

const DEFAULT_TITLE = "Archiwum łazików";

/** One generation as a ledger row: sticky year and mark, the drawing, then the story. */
function ArchiveEntry({ rover }: { rover: Rover }) {
  const titleId = `${roverAnchor(rover.slug)}-nazwa`;

  return (
    <article
      id={roverAnchor(rover.slug)}
      aria-labelledby={titleId}
      // Focus lands here after a jump from the index or from /projects
      tabIndex={-1}
      className="border-border grid scroll-mt-24 grid-cols-1 gap-8 border-t py-14 outline-none md:grid-cols-12 lg:gap-12 lg:py-20"
    >
      <div className="md:col-span-3">
        <div className="flex items-baseline gap-4 md:sticky md:top-28 md:flex-col md:gap-2">
          <span
            aria-hidden
            className="text-[5rem] leading-none font-bold tracking-tighter text-transparent select-none [-webkit-text-stroke:1.5px_oklch(1_0_0/0.25)] lg:text-[7rem]"
          >
            {rover.glyph}
          </span>
          {rover.year == null ? null : (
            <p className="text-muted-foreground font-mono text-sm tabular-nums">
              {rover.year}
            </p>
          )}
        </div>
      </div>

      <Reveal className="md:col-span-4">
        <div className="relative aspect-[4/3] bg-[radial-gradient(circle_at_50%_55%,var(--accent),transparent_70%)]">
          <Image
            loader={cmsImageLoader}
            src={rover.image.src}
            alt={rover.image.alt}
            fill
            sizes="(min-width: 768px) 30vw, 100vw"
            className="object-contain p-4"
          />
        </div>
      </Reveal>

      <Reveal delay={100} className="md:col-span-5">
        <h2
          id={titleId}
          className="text-foreground text-3xl font-bold tracking-tight text-balance sm:text-4xl"
        >
          {rover.name}
        </h2>
        <p className="text-primary mt-2 text-base font-medium text-balance">
          {rover.highlight}
        </p>
        <div className="text-muted-foreground mt-5 space-y-4 text-base leading-relaxed">
          {rover.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        {rover.features.length === 0 ? null : (
          <ul
            aria-label={`Najważniejsze cechy: ${rover.name}`}
            className="mt-6"
          >
            {rover.features.map((feature) => (
              <li
                key={feature}
                className="border-border text-foreground/90 border-t py-2.5 text-sm font-medium"
              >
                {feature}
              </li>
            ))}
          </ul>
        )}
      </Reveal>
    </article>
  );
}

export function ArchiveClient({
  copy,
  rovers,
}: {
  copy: ProjectsSectionCopy;
  rovers: Rover[];
}) {
  return (
    <div className="px-4 pt-10 pb-24 sm:px-6 lg:pb-32">
      <Link
        href="/projects"
        className="text-muted-foreground hover:text-foreground group inline-flex items-center gap-2 text-sm font-medium transition-colors"
      >
        <ArrowLeftIcon
          aria-hidden
          weight="bold"
          className="size-4 transition-transform group-hover:-translate-x-1 motion-reduce:transition-none"
        />
        Projekty
      </Link>

      <header className="motion-safe:animate-fade-up mt-10 max-w-4xl">
        <h1 className="text-foreground text-5xl leading-[1.05] font-bold tracking-tighter text-balance sm:text-6xl lg:text-7xl">
          <HighlightedText text={copy.title ?? DEFAULT_TITLE} />
        </h1>
        {copy.intro == null ? null : (
          <p className="text-muted-foreground mt-6 max-w-xl text-base leading-relaxed sm:text-lg">
            {copy.intro}
          </p>
        )}
      </header>

      {rovers.length === 0 ? null : (
        <>
          {/* Index of generations: one tap glides to the rover */}
          <nav
            aria-label="Generacje w archiwum"
            style={{ animationDelay: "0.2s" }}
            className="motion-safe:animate-fade-up mt-10"
          >
            <ul className="flex flex-wrap gap-2">
              {rovers.map((rover) => (
                <li key={rover.id}>
                  <SmoothScrollLink
                    targetId={roverAnchor(rover.slug)}
                    className="border-border text-muted-foreground hover:border-primary/50 hover:text-foreground focus-visible:ring-ring/50 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-2"
                  >
                    {rover.name}
                    {rover.year == null ? null : (
                      <span className="font-mono text-xs">{rover.year}</span>
                    )}
                  </SmoothScrollLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-16 lg:mt-20">
            {rovers.map((rover) => (
              <ArchiveEntry key={rover.id} rover={rover} />
            ))}
          </div>
        </>
      )}

      <div className="border-border mt-4 border-t pt-10">
        <Link
          href="/projects#aktualne"
          className="text-primary group inline-flex items-center gap-2 text-sm font-medium"
        >
          <ArrowLeftIcon
            aria-hidden
            weight="bold"
            className="size-4 transition-transform group-hover:-translate-x-1 motion-reduce:transition-none"
          />
          Zobacz aktualne łaziki
        </Link>
      </div>
    </div>
  );
}
