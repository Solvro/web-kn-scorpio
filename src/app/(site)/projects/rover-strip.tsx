import { ArrowDownIcon } from "@phosphor-icons/react/ssr";
import Image from "next/image";

import { SmoothScrollLink } from "@/components/smooth-scroll-link";
import type { Rover } from "@/lib/api/rovers";
import { cmsImageLoader } from "@/lib/cms-image";

/** Id of a rover's stage in the "current rovers" section; the hero strip links to it. */
export function roverAnchor(slug: string): string {
  return `lazik-${slug}`;
}

/**
 * Quick links to the current rovers, on one panel that overlaps the bottom of
 * the hero photo. Each link glides to the rover's stage further down.
 */
export function RoverStrip({ rovers }: { rovers: Rover[] }) {
  if (rovers.length === 0) {
    return null;
  }

  return (
    <nav
      aria-labelledby="szybki-dostep"
      style={{ animationDelay: "0.9s" }}
      className="border-border bg-card/85 motion-safe:animate-fade-up relative z-10 -mt-6 rounded-lg border backdrop-blur-md md:-mt-10"
    >
      <p
        id="szybki-dostep"
        className="text-muted-foreground border-border border-b px-5 py-3 text-sm"
      >
        Przejdź do łazika
      </p>
      <ul className="divide-border grid grid-cols-1 divide-y md:grid-cols-3 md:divide-x md:divide-y-0">
        {rovers.map((rover) => (
          <li key={rover.id}>
            <SmoothScrollLink
              targetId={roverAnchor(rover.slug)}
              className="group hover:bg-accent/40 focus-visible:bg-accent/40 flex h-full items-center gap-4 px-5 py-4 transition-colors duration-300 outline-none"
            >
              <div className="relative aspect-[4/3] w-24 shrink-0 sm:w-28">
                <Image
                  loader={cmsImageLoader}
                  src={rover.image.src}
                  alt=""
                  fill
                  sizes="112px"
                  className="ease-out-expo object-contain transition-transform duration-500 group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-foreground text-xl font-semibold tracking-tight">
                  {rover.name}
                </p>
                <p className="text-muted-foreground mt-1 line-clamp-2 text-sm leading-snug">
                  {rover.highlight}
                </p>
              </div>
              <span
                aria-hidden
                className="border-border text-foreground group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground group-focus-visible:border-primary group-focus-visible:bg-primary group-focus-visible:text-primary-foreground flex size-9 shrink-0 items-center justify-center rounded-full border transition-colors duration-300"
              >
                <ArrowDownIcon
                  weight="bold"
                  className="size-4 transition-transform duration-300 group-hover:translate-y-0.5 motion-reduce:transition-none"
                />
              </span>
            </SmoothScrollLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
