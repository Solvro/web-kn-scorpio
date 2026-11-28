"use client";

import { ArrowUpRightIcon } from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";

import { FullBleedSection } from "@/components/full-bleed-section";
import { HighlightedText } from "@/components/highlighted-text";
import { Reveal } from "@/components/reveal";
import type { SectionHeading } from "@/lib/api/home-page";
import type { Project } from "@/lib/api/projects";
import { cmsImageLoader } from "@/lib/cms-image";
import type { CmsImage } from "@/lib/cms-image";
import { cn } from "@/lib/utils";

// 4-2 / 2-4 rhythm on desktop so the wide Twardowsky render gets the wide slot.
const SPANS = [
  "md:col-span-4",
  "md:col-span-2",
  "md:col-span-2",
  "md:col-span-4",
];

/**
 * Tile for a project whose picture is a logo or graphic (image_fit "contain"):
 * text over it would cover it and cropping would cut it, so the logo sits whole
 * on a light plate (like partner logos) with the text below on the card.
 */
function LogoTile({
  project,
  image,
  index,
}: {
  project: Project;
  image: CmsImage;
  index: number;
}) {
  return (
    <Reveal
      delay={index * 90}
      className={cn(
        "group border-border bg-card flex min-h-[300px] flex-col gap-5 overflow-hidden rounded-lg border p-4 sm:p-5",
        SPANS[index],
      )}
    >
      <div className="bg-plate relative min-h-28 flex-1 overflow-hidden rounded-md">
        <Image
          loader={cmsImageLoader}
          src={image.src}
          alt={image.alt}
          fill
          sizes="(min-width: 768px) 33vw, 100vw"
          className="object-contain p-[8%] transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
      </div>
      <div className="px-2 pb-2 sm:px-3 sm:pb-3">
        <p className="text-muted-foreground text-sm font-medium">
          {project.tagline}
        </p>
        <h3 className="text-foreground mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
          {project.name}
        </h3>
        <p className="text-muted-foreground mt-2 max-w-md text-sm leading-relaxed">
          {project.description}
        </p>
      </div>
    </Reveal>
  );
}

export function ProjectsSection({
  heading,
  projects,
}: {
  heading: SectionHeading;
  projects: Project[];
}) {
  if (projects.length === 0) {
    return null;
  }

  const tiles = projects.slice(0, SPANS.length);

  return (
    <FullBleedSection className="py-24 lg:py-32">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <Reveal className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            {heading.title === "" ? null : (
              <h2 className="text-foreground text-4xl font-bold tracking-tighter sm:text-5xl lg:text-6xl">
                <HighlightedText text={heading.title} />
              </h2>
            )}
            {heading.intro == null ? null : (
              <p className="text-muted-foreground mt-4 max-w-lg text-base leading-relaxed sm:text-lg">
                {heading.intro}
              </p>
            )}
          </div>
          <Link
            href="/projects"
            className="text-primary group inline-flex items-center gap-1.5 text-sm font-medium"
          >
            Wszystkie projekty
            <ArrowUpRightIcon
              weight="bold"
              className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-6 md:grid-rows-[340px_340px]">
          {tiles.map((project, index) =>
            project.image != null && project.imageFit === "contain" ? (
              <LogoTile
                key={project.id}
                project={project}
                image={project.image}
                index={index}
              />
            ) : (
              <Reveal
                key={project.id}
                delay={index * 90}
                className={cn(
                  "group relative min-h-[300px] overflow-hidden rounded-lg",
                  SPANS[index],
                  project.image == null &&
                    "from-primary/90 to-secondary bg-linear-to-br",
                )}
              >
                {project.image == null ? null : (
                  <>
                    <Image
                      loader={cmsImageLoader}
                      src={project.image.src}
                      alt={project.image.alt}
                      fill
                      sizes="(min-width: 768px) 66vw, 100vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                    />
                    <div className="from-background via-background/60 absolute inset-0 bg-linear-to-t to-transparent to-70%" />
                  </>
                )}
                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                  <p
                    className={cn(
                      "text-sm font-medium",
                      project.image == null
                        ? "text-primary-foreground/80"
                        : "text-foreground/75",
                    )}
                  >
                    {project.tagline}
                  </p>
                  <h3 className="text-foreground mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
                    {project.name}
                  </h3>
                  <p
                    className={cn(
                      "mt-2 max-w-md text-sm leading-relaxed",
                      project.image == null
                        ? "text-primary-foreground/90"
                        : "text-muted-foreground",
                    )}
                  >
                    {project.description}
                  </p>
                </div>
              </Reveal>
            ),
          )}
        </div>
      </div>
    </FullBleedSection>
  );
}
