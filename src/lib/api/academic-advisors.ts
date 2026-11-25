import { readItems } from "@directus/sdk";

import { directus, getDirectusAssetUrl } from "@/lib/directus";
import { directusQuery } from "@/lib/directus-query";

export interface AcademicAdvisor {
  id: string;
  name: string;
  email: string;
  phone: string;
  web: string;
  avatar: string;
}

export async function getAcademicAdvisors() {
  return directusQuery(
    "academic_advisors",
    async () => {
      const data = (await directus.request(
        readItems("academic_advisors", {
          fields: ["id", "name", "email", "phone", "web", "avatar"],
        }),
      )) as AcademicAdvisor[];

      return data.map((member) => ({
        ...member,
        avatar: getDirectusAssetUrl(member.avatar),
      }));
    },
    [],
  );
}
