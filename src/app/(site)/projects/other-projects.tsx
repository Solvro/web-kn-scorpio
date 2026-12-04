import { ArrowUpRightIcon } from "@phosphor-icons/react/ssr";

import { Reveal } from "@/components/reveal";
import { SmoothScrollLink } from "@/components/smooth-scroll-link";
import type { Project } from "@/lib/api/projects";
import type { ProjectsSectionCopy } from "@/lib/api/projects-page";

import { ProjectImage } from "./project-image";
import { SectionHeader } from "./section-header";

const IMAGE_SIZES = "(min-width: 1024px) 26vw, (min-width: 640px) 40vw, 100vw";
const DEFAULT_LINK_LABEL = "Dowiedz się więcej";
const HEADING_ID = "inne-projekty";

function projectAnchor(slug: string): string {
  return `projekt-${slug}`;
}

/** A project described in full: picture beside its name, story and an optional link. */
function ProjectEntry({ project }: { project: Project }) {
  const titleId = `${projectAnchor(project.slug)}-nazwa`;

  return (
    <article
      id={projectAnchor(project.slug)}
      aria-labelledby={titleId}
      // Focus lands here after a jump from the list of projects
      tabIndex={-1}
      className="group grid scroll-mt-28 grid-cols-1 gap-6 outline-none sm:grid-cols-5 sm:gap-8"
    >
      <ProjectImage
        image={project.image}
        logo={project.imageFit === "contain"}
        sizes={IMAGE_SIZES}
        className="aspect-[4/3] sm:col-span-2"
      />
      <div className="sm:col-span-3">
        {project.tagline === "" ? null : (
          <p className="text-primary text-sm font-medium">{project.tagline}</p>
        )}
        <h3
          id={titleId}
          className="text-foreground mt-1 text-2xl font-bold tracking-tight text-balance sm:text-3xl"
        >
          {project.name}
        </h3>
        <div className="text-muted-foreground mt-4 space-y-3 text-base leading-relaxed">
          {project.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        {project.linkUrl == null ? null : (
          <a
            href={project.linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary group/link mt-6 inline-flex items-center gap-1.5 text-sm font-medium"
          >
            {project.linkLabel ?? DEFAULT_LINK_LABEL}
            <ArrowUpRightIcon
              aria-hidden
              weight="bold"
              className="size-4 transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 motion-reduce:transition-none"
            />
            <span className="sr-only"> (otwiera się w nowej karcie)</span>
          </a>
        )}
      </div>
    </article>
  );
}

export function OtherProjects({
  copy,
  projects,
}: {
  copy: ProjectsSectionCopy;
  projects: Project[];
}) {
  if (projects.length === 0) {
    return null;
  }

  return (
    // A plain section, not FullBleedSection: its overflow-hidden would break the sticky column.
    <section
      id="inne"
      aria-labelledby={copy.title == null ? undefined : HEADING_ID}
      className="border-border scroll-mt-20 border-t px-4 py-24 sm:px-6 lg:py-32"
    >
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <SectionHeader
              id={HEADING_ID}
              title={copy.title}
              intro={copy.intro}
              size="small"
            />
            {/* Contents of the list on the right; on phones the entries follow right below */}
            <nav aria-label="Spis projektów" className="mt-10 hidden lg:block">
              <ul className="border-border border-t">
                {projects.map((project) => (
                  <li key={project.id} className="border-border border-b">
                    <SmoothScrollLink
                      targetId={projectAnchor(project.slug)}
                      className="text-muted-foreground hover:text-foreground focus-visible:text-foreground flex items-baseline justify-between gap-4 py-3 text-sm transition-colors"
                    >
                      <span className="font-medium">{project.name}</span>
                      {project.tagline === "" ? null : (
                        <span className="truncate text-xs">
                          {project.tagline}
                        </span>
                      )}
                    </SmoothScrollLink>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>

        <ul className="divide-border flex flex-col divide-y lg:col-span-8">
          {projects.map((project) => (
            <li key={project.id} className="py-12 first:pt-0 last:pb-0">
              <Reveal>
                <ProjectEntry project={project} />
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
