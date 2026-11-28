import { readItems } from "@directus/sdk";

import { directus } from "@/lib/directus";
import { directusQuery } from "@/lib/directus-query";

export interface Stat {
  id: number;
  value: number;
  label: string;
}

export async function getStats(): Promise<Stat[]> {
  return directusQuery(
    "stats",
    async () => {
      return (await directus.request(
        readItems("stats", {
          fields: ["id", "value", "label"],
          sort: ["sort"],
        }),
      )) as Stat[];
    },
    [],
  );
}
