import type { Route } from "next";
import Link from "next/link";

import { getProjects } from "@/lib/api/projects/api";
import type { ProjectFilter } from "@/lib/api/projects/types";

import { PageHeader } from "./page-header";

interface ProjectsListPageProps {
  title: string;
  description?: string;
  filter?: ProjectFilter;
  emptyMessage?: string;
}

export function ProjectsListPage({
  title,
  description,
  filter,
  emptyMessage = "Brak projektów do wyświetlenia.",
}: ProjectsListPageProps) {
  const projects = getProjects(filter);

  return (
    <main className="container mx-auto px-4 py-12">
      <PageHeader title={title} description={description} />

      {projects.length === 0 ? (
        <p className="text-muted-foreground">{emptyMessage}</p>
      ) : (
        // TEMPORARY: replaced by <ProjectGrid /> in step 3
        <ul className="space-y-2">
          {projects.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/src/app/(site)/projects/${p.slug}` as Route}
                className="hover:text-primary underline-offset-4 hover:underline"
              >
                {p.title} ({p.year})
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
