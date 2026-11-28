import { readItems } from "@directus/sdk";

import { directus } from "@/lib/directus";
import { directusQuery } from "@/lib/directus-query";

export type RecruitmentStepIcon =
  "cursor-click" | "clipboard-text" | "paper-plane-tilt";

export interface RecruitmentStep {
  id: number;
  icon: RecruitmentStepIcon;
  title: string;
  text: string;
}

export async function getRecruitmentSteps(): Promise<RecruitmentStep[]> {
  return directusQuery(
    "recruitment_steps",
    async () => {
      return (await directus.request(
        readItems("recruitment_steps", {
          fields: ["id", "icon", "title", "text"],
          sort: ["sort"],
        }),
      )) as RecruitmentStep[];
    },
    [],
  );
}
