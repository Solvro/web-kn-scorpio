import type { Metadata } from "next";

import { getDivisions } from "@/lib/api/divisions";
import { getRecruitmentBenefits } from "@/lib/api/recruitment-benefits";
import { getRecruitmentPage } from "@/lib/api/recruitment-page";
import { getRecruitmentSteps } from "@/lib/api/recruitment-steps";
import { metaDescription } from "@/lib/metadata";
import { isRecruitmentOpen } from "@/lib/recruitment-deadline";

import { RecruitmentPageClient } from "./client";

// Description from the CMS intro, so the copy is written once.
export async function generateMetadata(): Promise<Metadata> {
  const page = await getRecruitmentPage();
  return {
    title: "Rekrutacja | KN SCORPIO",
    description: metaDescription(
      page?.hero.subtitle,
      "Dołącz do Koła Naukowego Scorpio na Politechnice Wrocławskiej i zbuduj z nami kolejny łazik marsjański.",
    ),
  };
}

// Re-render at most every 5 minutes, so the deadline and CMS edits stay current.
export const revalidate = 300;

export default async function RecruitmentPage() {
  const [page, steps, divisions, benefits] = await Promise.all([
    getRecruitmentPage(),
    getRecruitmentSteps(),
    getDivisions(),
    getRecruitmentBenefits(),
  ]);

  return (
    <RecruitmentPageClient
      page={page}
      isOpen={page != null && isRecruitmentOpen(page.deadline)}
      steps={steps}
      divisions={divisions}
      benefits={benefits}
    />
  );
}
