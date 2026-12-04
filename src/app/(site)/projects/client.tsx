import { plural } from "@/lib/achievements";
import type { Project } from "@/lib/api/projects";
import type { ProjectsPageContent } from "@/lib/api/projects-page";
import type { Rover } from "@/lib/api/rovers";

import { ArchiveSection } from "./archive-section";
import { CurrentRovers } from "./current-rovers";
import { OtherProjects } from "./other-projects";
import { ProjectsHero } from "./projects-hero";

const NO_COPY = { title: null, intro: null };

/**
 * /projects in three parts, each with its own layout: current rovers as large
 * showcases, other projects as a described index, older rovers as a compact list.
 */
export function ProjectsPageClient({
  page,
  rovers,
  projects,
}: {
  page: ProjectsPageContent | null;
  rovers: Rover[];
  projects: Project[];
}) {
  // The CMS sorts rovers oldest first; the page shows the newest first.
  const newestFirst = rovers.toReversed();
  const current = newestFirst.filter((rover) => rover.category === "current");
  const archive = newestFirst.filter((rover) => rover.category === "archive");

  const stats = [
    {
      value: rovers.length,
      label: plural(rovers.length, {
        one: "generacja łazika",
        few: "generacje łazika",
        many: "generacji łazika",
      }),
    },
    {
      value: projects.length,
      label: plural(projects.length, {
        one: "inny projekt",
        few: "inne projekty",
        many: "innych projektów",
      }),
    },
  ].filter((stat) => stat.value > 0);

  return (
    <>
      {page == null ? (
        <h1 className="text-foreground px-4 pt-14 text-5xl font-bold tracking-tighter sm:px-6 sm:text-6xl lg:pt-20 lg:text-8xl">
          Projekty
        </h1>
      ) : (
        <ProjectsHero hero={page.hero} rovers={current} stats={stats} />
      )}

      <CurrentRovers copy={page?.rovers ?? NO_COPY} rovers={current} />
      <OtherProjects copy={page?.other ?? NO_COPY} projects={projects} />
      <ArchiveSection copy={page?.archive ?? NO_COPY} rovers={archive} />
    </>
  );
}
