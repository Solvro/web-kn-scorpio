import { ArrowRightIcon } from "@phosphor-icons/react/ssr";
import type { Route } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { NavigationMenuLink } from "@/components/ui/navigation-menu";
import { plural } from "@/lib/achievements";
import type { NavProjectsData } from "@/lib/api/nav-projects";
import { cmsImageLoader } from "@/lib/cms-image";

// Anchors on /projects (see current-rovers.tsx, other-projects.tsx and rover-strip.tsx).
export const ALL_PROJECTS_HREF = "/projects";
export const OTHER_PROJECTS_HREF = "/projects#inne";
export const ARCHIVE_HREF = "/projects/archive";

export function roverHref(slug: string): Route {
  return `/projects#lazik-${slug}` as Route;
}

/** Links of the "Projekty" group, in menu order; the mobile menu lists these. */
export function projectsMenuLinks(
  data: NavProjectsData,
): { href: string; label: string }[] {
  return [
    { href: ALL_PROJECTS_HREF, label: "Wszystkie projekty" },
    ...data.rovers.map((rover) => ({
      href: roverHref(rover.slug),
      label: rover.name,
    })),
    ...(data.otherCount > 0
      ? [{ href: OTHER_PROJECTS_HREF, label: "Inne projekty" }]
      : []),
    ...(data.archiveCount > 0
      ? [{ href: ARCHIVE_HREF, label: "Archiwum łazików" }]
      : []),
  ];
}

function MenuLink({
  href,
  className,
  children,
}: {
  href: string;
  className: string;
  children: ReactNode;
}) {
  return (
    // Classes go on NavigationMenuLink, where cn() resolves them against its own
    // defaults (flex, gap, padding); on the rendered Link they would just be appended.
    <NavigationMenuLink
      className={className}
      render={<Link href={href as Route}>{children}</Link>}
    />
  );
}

// Keeps a count on the same line as its noun.
const NBSP = "\u00A0";

const ROW =
  "group/row hover:bg-accent/50 focus-visible:bg-accent/50 flex items-center gap-4 rounded-md p-2.5 transition-colors outline-none";

const MORE_ROW =
  "group/more hover:bg-accent/50 focus-visible:bg-accent/50 flex items-center justify-between gap-3 rounded-md p-2.5 transition-colors outline-none";

const ROW_ARROW =
  "text-primary size-4 shrink-0 -translate-x-1 opacity-0 transition-all motion-reduce:transition-none";

/**
 * Desktop "Projekty" menu: the current rovers on the left (their cut-outs, as on
 * the page), the rest of the section on the right, and the overview link last.
 */
export function NavProjects({ data }: { data: NavProjectsData }) {
  const more = [
    data.otherCount > 0
      ? {
          href: OTHER_PROJECTS_HREF,
          title: "Inne projekty",
          caption: `${String(data.otherCount)}${NBSP}${plural(data.otherCount, {
            one: "projekt",
            few: "projekty",
            many: "projektów",
          })} poza łazikami`,
        }
      : null,
    data.archiveCount > 0
      ? {
          href: ARCHIVE_HREF,
          title: "Archiwum łazików",
          caption: `${String(data.archiveCount)}${NBSP}${plural(
            data.archiveCount,
            {
              one: "starsza generacja",
              few: "starsze generacje",
              many: "starszych generacji",
            },
          )}`,
        }
      : null,
  ].filter((item) => item != null);

  return (
    <div className="grid w-[min(48rem,calc(100vw-2rem))] grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <div className="p-3">
        {data.rovers.length === 0 ? null : (
          <>
            <p className="text-muted-foreground px-2.5 pt-1 pb-2 text-xs font-medium">
              Aktualne łaziki
            </p>
            <ul>
              {data.rovers.map((rover) => (
                <li key={rover.slug}>
                  <MenuLink href={roverHref(rover.slug)} className={ROW}>
                    <span className="relative aspect-[4/3] w-20 shrink-0 bg-[radial-gradient(circle_at_50%_55%,var(--accent),transparent_70%)]">
                      <Image
                        loader={cmsImageLoader}
                        src={rover.image.src}
                        alt=""
                        fill
                        sizes="80px"
                        className="ease-out-expo object-contain transition-transform duration-500 group-hover/row:scale-110 motion-reduce:transition-none motion-reduce:group-hover/row:scale-100"
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="text-foreground block text-base font-semibold">
                        {rover.name}
                      </span>
                      <span className="text-muted-foreground mt-0.5 block truncate text-sm">
                        {rover.highlight}
                      </span>
                    </span>
                    <ArrowRightIcon
                      aria-hidden
                      weight="bold"
                      className={`${ROW_ARROW} group-hover/row:translate-x-0 group-hover/row:opacity-100 group-focus-visible/row:translate-x-0 group-focus-visible/row:opacity-100`}
                    />
                  </MenuLink>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <div className="border-border bg-card/60 flex flex-col border-l p-3">
        {more.length === 0 ? null : (
          <>
            <p className="text-muted-foreground px-2.5 pt-1 pb-2 text-xs font-medium">
              Więcej
            </p>
            <ul>
              {more.map((item) => (
                <li key={item.href}>
                  <MenuLink href={item.href} className={MORE_ROW}>
                    <span className="min-w-0">
                      <span className="text-foreground block text-base font-semibold whitespace-nowrap">
                        {item.title}
                      </span>
                      <span className="text-muted-foreground mt-0.5 block truncate text-sm">
                        {item.caption}
                      </span>
                    </span>
                    <ArrowRightIcon
                      aria-hidden
                      weight="bold"
                      className={`${ROW_ARROW} group-hover/more:translate-x-0 group-hover/more:opacity-100 group-focus-visible/more:translate-x-0 group-focus-visible/more:opacity-100`}
                    />
                  </MenuLink>
                </li>
              ))}
            </ul>
          </>
        )}

        <div className="border-border mt-auto border-t pt-3">
          <MenuLink
            href={ALL_PROJECTS_HREF}
            className="group/all text-primary hover:bg-accent/50 focus-visible:bg-accent/50 flex items-center justify-between gap-2 rounded-md p-2.5 text-sm font-semibold transition-colors outline-none"
          >
            Wszystkie projekty
            <ArrowRightIcon
              aria-hidden
              weight="bold"
              className="size-4 transition-transform group-hover/all:translate-x-1 motion-reduce:transition-none"
            />
          </MenuLink>
        </div>
      </div>
    </div>
  );
}
