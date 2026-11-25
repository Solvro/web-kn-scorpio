import { readItems } from "@directus/sdk";

import { directus } from "@/lib/directus";
import { directusQuery } from "@/lib/directus-query";

export interface Workshop {
  id: string;
  city: string;
  location: string;
  street: string;
}

export async function getWorkshops() {
  return directusQuery(
    "workshops",
    async () => {
      return (await directus.request(
        readItems("workshops", {
          fields: ["id", "city", "location", "street"],
        }),
      )) as Workshop[];
    },
    [],
  );
}
