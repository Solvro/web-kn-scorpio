import { getProjects } from "@/lib/api/projects";
import { getRovers } from "@/lib/api/rovers";
import type { CmsImage } from "@/lib/cms-image";

/** What the navbar's "Projekty" menu shows; plain data so it can go to client components. */
export interface NavProjectsData {
  /** Current rovers, newest first. */
  rovers: { slug: string; name: string; highlight: string; image: CmsImage }[];
  archiveCount: number;
  otherCount: number;
}

export async function getNavProjects(): Promise<NavProjectsData> {
  const [rovers, projects] = await Promise.all([getRovers(), getProjects()]);
  return {
    rovers: rovers
      .filter((rover) => rover.category === "current")
      .toReversed()
      .map(({ slug, name, highlight, image }) => ({
        slug,
        name,
        highlight,
        image,
      })),
    archiveCount: rovers.filter((rover) => rover.category === "archive").length,
    otherCount: projects.length,
  };
}
