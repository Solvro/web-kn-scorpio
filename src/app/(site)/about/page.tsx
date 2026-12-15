import type { Metadata } from "next";

import { getAboutPage, getAboutTimeline } from "@/lib/api/about";
import { getDivisions } from "@/lib/api/divisions";
import { isRecruitmentAvailable } from "@/lib/api/recruitment-page";
import { getStats } from "@/lib/api/stats";
import { metaDescription } from "@/lib/metadata";

import { AboutPageClient } from "./client";

// Description from the CMS intro, so the copy is written once.
export async function generateMetadata(): Promise<Metadata> {
  const page = await getAboutPage();
  return {
    title: "O nas",
    description: metaDescription(
      page?.hero.intro,
      "Koło Naukowe Scorpio z Politechniki Wrocławskiej: kim jesteśmy i czym się zajmujemy.",
    ),
  };
}

// Static, re-rendered at most every 5 minutes so CMS edits show up without a redeploy.
export const revalidate = 300;

export default async function AboutPage() {
  const [page, timeline, stats, divisions, recruitmentAvailable] =
    await Promise.all([
      getAboutPage(),
      getAboutTimeline(),
      getStats(),
      getDivisions(),
      isRecruitmentAvailable(),
    ]);
  return (
    <AboutPageClient
      page={page}
      timeline={timeline}
      stats={stats}
      divisions={divisions}
      recruitmentAvailable={recruitmentAvailable}
    />
  );
}
