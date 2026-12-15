import type { Metadata } from "next";

import { getProjectsPage } from "@/lib/api/projects-page";
import { getRovers } from "@/lib/api/rovers";
import { metaDescription } from "@/lib/metadata";

import { ArchiveClient } from "./client";

// Description from the CMS intro, so the copy is written once.
export async function generateMetadata(): Promise<Metadata> {
  const page = await getProjectsPage();
  return {
    title: "Archiwum łazików",
    description: metaDescription(
      page?.archivePage.intro,
      "Starsze generacje łazików marsjańskich Koła Naukowego Scorpio.",
    ),
  };
}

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
