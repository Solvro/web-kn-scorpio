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
};

export async function getGeneralInfo(): Promise<General> {
  return directusQuery(
    "general",
    async () => {
      return (await directus.request(
        readSingleton("general", {
          fields: [
            "id",
            "location_department",
            "location_street",
            "location_city",
            "contact_email",
            "social_fb",
            "social_ig",
            "social_ln",
            "social_yt",
          ],
        }),
      )) as General;
    },
    GENERAL_INFO_FALLBACK,
    { critical: false },
  );
}
