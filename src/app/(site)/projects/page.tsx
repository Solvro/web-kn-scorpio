import type { Metadata } from "next";

import { getProjects } from "@/lib/api/projects";
import { getProjectsPage } from "@/lib/api/projects-page";
import { getRovers } from "@/lib/api/rovers";

import { ProjectsPageClient } from "./client";

export const metadata: Metadata = {
  title: "Projekty",
  description:
    "Łaziki marsjańskie i pozostałe projekty Koła Naukowego Off-Road SCORPIO z Politechniki Wrocławskiej.",
};

// Static, re-rendered at most every 5 minutes so CMS edits show up without a redeploy.
export const revalidate = 300;

export default async function ProjectsPage() {
  const [page, rovers, projects] = await Promise.all([
    getProjectsPage(),
    getRovers(),
    getProjects(),
  ]);
  return <ProjectsPageClient page={page} rovers={rovers} projects={projects} />;
}
