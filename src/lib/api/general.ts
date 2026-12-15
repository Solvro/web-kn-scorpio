import { readSingleton } from "@directus/sdk";

import { directus } from "@/lib/directus";
import { directusQuery } from "@/lib/directus-query";

export interface General {
  id: string;
  location_department: string;
  location_street: string;
  location_city: string;
  contact_email: string;
  social_fb: string;
  social_ig: string;
  social_ln: string;
  social_yt: string;
  /** Year the club was founded; drives the automatic "lat działania" stat. */
  founded_year: number | null;
  /** Short description of the club: footer and the home page meta description. */
  description: string | null;
}

const GENERAL_INFO_FALLBACK: General = {
  id: "",
  location_department: "",
  location_street: "",
  location_city: "",
  contact_email: "",
  social_fb: "",
  social_ig: "",
  social_ln: "",
  social_yt: "",
  founded_year: null,
  description: null,
};

export async function getGeneralInfo(): Promise<General> {
  return directusQuery(
    "general",
    async () => {
      const general = (await directus.request(
        // "*" so a CMS without the newer fields (founded_year, description) still answers.
        readSingleton("general", { fields: ["*"] }),
      )) as Partial<General>;
      return { ...GENERAL_INFO_FALLBACK, ...general };
    },
    GENERAL_INFO_FALLBACK,
    { critical: false },
  );
}
