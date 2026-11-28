import { MOCK_PROJECTS } from "./mock";
import type { Project, ProjectFilter } from "./types";

// The only file that changes when we move to Directus.
// Keep the signatures and return types the same.

export function getProjects(filter: ProjectFilter = {}): Project[] {
  return MOCK_PROJECTS.filter(
    (p) =>
      (filter.type === undefined || p.type === filter.type) &&
      (filter.status === undefined || p.status === filter.status) &&
      (filter.featured === undefined || p.featured === filter.featured),
  ).toSorted((a, b) => b.year - a.year); // newest first
}

export function getProject(slug: string): Project | null {
  return MOCK_PROJECTS.find((p) => p.slug === slug) ?? null;
}

export function getProjectSlugs(): string[] {
  return MOCK_PROJECTS.map((p) => p.slug);
}
