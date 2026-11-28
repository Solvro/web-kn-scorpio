import { Reveal } from "@/components/reveal";
import type { ProjectsSectionCopy } from "@/lib/api/projects-page";
import type { Rover } from "@/lib/api/rovers";
import { cn } from "@/lib/utils";

import { ProjectImage } from "./project-image";
import { roverAnchor } from "./rover-strip";
import { SectionHeader } from "./section-header";

const IMAGE_SIZES = "(min-width: 1024px) 55vw, 100vw";
const HEADING_ID = "aktualne-laziki";

/** One current rover on its own stage: the render over its outlined generation mark, then the story. */
function RoverShowcase({ rover, index }: { rover: Rover; index: number }) {
  // Stages alternate: rover left, then right.
  const reversed = index % 2 === 1;
  const titleId = `${roverAnchor(rover.slug)}-nazwa`;

  return (
    <article
      id={roverAnchor(rover.slug)}
      aria-labelledby={titleId}
      // Focus lands here after a jump from the hero's quick links
      tabIndex={-1}
      className="grid scroll-mt-24 grid-cols-1 items-center gap-6 outline-none lg:grid-cols-12 lg:gap-12"
    >
      <Reveal
        className={cn(
          "relative isolate lg:col-span-7",
          reversed && "lg:order-2",
        )}
      >
        {/* Warm glow and the generation mark sit behind the cut-out */}
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_55%,var(--accent),transparent_68%)]"
        />
        <span
          aria-hidden
          className="absolute inset-0 -z-10 flex items-center justify-center text-[clamp(11rem,32vw,26rem)] leading-none font-bold tracking-tighter text-transparent select-none [-webkit-text-stroke:1.5px_oklch(1_0_0/0.13)]"
        >
          {rover.glyph}
        </span>
        <ProjectImage
          image={rover.image}
          cutout
          sizes={IMAGE_SIZES}
          parallax
          className="aspect-[4/3] bg-none"
        />
      </Reveal>

      <Reveal
        delay={120}
        className={cn("lg:col-span-5", reversed && "lg:order-1")}
      >
        {rover.year == null ? null : (
          <p className="text-muted-foreground font-mono text-sm">
            {rover.year}
          </p>
        )}
        <h3
          id={titleId}
          className="text-foreground mt-2 text-4xl font-bold tracking-tighter text-balance sm:text-5xl"
        >
          {rover.name}
        </h3>
        <p className="text-primary mt-3 text-lg font-medium text-balance">
          {rover.highlight}
        </p>
        <div className="text-muted-foreground mt-6 max-w-lg space-y-4 text-base leading-relaxed">
          {rover.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        {rover.features.length === 0 ? null : (
          <ul
            aria-label={`Najważniejsze cechy: ${rover.name}`}
            className="mt-8 grid max-w-lg grid-cols-1 gap-x-6 sm:grid-cols-2"
          >
            {rover.features.map((feature) => (
              <li
                key={feature}
                className="border-border text-foreground/90 border-t py-3 text-sm font-medium"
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

export function CurrentRovers({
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
      id="aktualne"
      aria-labelledby={copy.title == null ? undefined : HEADING_ID}
      className="scroll-mt-20 px-4 pt-16 pb-24 sm:px-6 lg:pt-24 lg:pb-32"
    >
      <SectionHeader id={HEADING_ID} title={copy.title} intro={copy.intro} />
      <div className="mt-12 flex flex-col gap-24 lg:mt-16 lg:gap-36">
        {rovers.map((rover, index) => (
          <RoverShowcase key={rover.id} rover={rover} index={index} />
        ))}
      </div>
    </section>
  );
}
