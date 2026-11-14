export type ProjectType = "rover" | "other";
export type ProjectStatus = "current" | "archived";

export interface ProjectImage {
  src: string;
  alt: string;
}

export interface ProjectSpec {
  label: string;
  value: string;
}

export interface Project {
  slug: string;
  title: string;
  tagline: string; // ~70 chars, used in cards and the nav
  description: string;
  type: ProjectType;
  status: ProjectStatus;
  year: number;
  featured: boolean;
  cover: ProjectImage | null;
  gallery: ProjectImage[];
  specs: ProjectSpec[];
}

export interface ProjectFilter {
  type?: ProjectType;
  status?: ProjectStatus;
  featured?: boolean;
}

// Slugs that collide with static routes. Block these in Directus too.
export const RESERVED_SLUGS = ["archive", "other"] as const;
