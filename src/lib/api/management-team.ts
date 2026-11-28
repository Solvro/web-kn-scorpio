import { readItems } from "@directus/sdk";

import { directus, getDirectusAssetUrl } from "@/lib/directus";
import { directusQuery } from "@/lib/directus-query";

export interface ManagementTeamMember {
  id: string;
  name: string;
  role: string;
  phone: string;
  avatar: string;
}

export async function getManagementTeam() {
  return directusQuery(
    "management_team",
    async () => {
      const data = (await directus.request(
        readItems("management_team", {
          fields: ["id", "name", "role", "phone", "avatar"],
        }),
      )) as ManagementTeamMember[];

      return data.map((member) => ({
        ...member,
        avatar: getDirectusAssetUrl(member.avatar),
      }));
    },
    [],
  );
}
