import type { Metadata } from "next";

import { getProjectsPage } from "@/lib/api/projects-page";
import { getRovers } from "@/lib/api/rovers";

import { ArchiveClient } from "./client";

export const metadata: Metadata = {
  title: "Archiwum łazików",
  description:
    "Starsze generacje łazików marsjańskich Koła Naukowego Off-Road SCORPIO: od Scorpio 1 z 2011 roku po Scorpio N.",
};

// Static, re-rendered at most every 5 minutes so CMS edits show up without a redeploy.
export const revalidate = 300;

export default async function ArchivePage() {
  const [page, rovers] = await Promise.all([getProjectsPage(), getRovers()]);
  // The CMS sorts rovers oldest first; the archive reads newest first, like /projects.
  const archive = rovers
    .filter((rover) => rover.category === "archive")
    .toReversed();

  return (
    <ArchiveClient
      copy={page?.archivePage ?? { title: null, intro: null }}
      rovers={archive}
    />
  );
}
