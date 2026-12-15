import type { Metadata } from "next";

import { getAchievements, getSuccessesPage } from "@/lib/api/achievements";
import { metaDescription } from "@/lib/metadata";

import { SuccessesPageClient } from "./client";

// Description from the CMS intro, so the copy is written once.
export async function generateMetadata(): Promise<Metadata> {
  const page = await getSuccessesPage();
  return {
    title: "Sukcesy",
    description: metaDescription(
      page?.hero.subtitle,
      "Miejsca na podium zawodów Rover Challenge i nagrody Koła Naukowego Scorpio.",
    ),
  };
}

// Static, re-rendered at most every 5 minutes so CMS edits show up without a redeploy.
export const revalidate = 300;

export default async function SuccessesPage() {
  const [page, achievements] = await Promise.all([
    getSuccessesPage(),
    getAchievements(),
  ]);
  return <SuccessesPageClient page={page} achievements={achievements} />;
}
