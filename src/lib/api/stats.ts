import { readItems } from "@directus/sdk";

import { plural, tallyAchievements } from "@/lib/achievements";
import { getAchievements } from "@/lib/api/achievements";
import { getGeneralInfo } from "@/lib/api/general";
import { getRovers } from "@/lib/api/rovers";
import { cleanText } from "@/lib/api/text";
import { directus } from "@/lib/directus";
import { directusQuery } from "@/lib/directus-query";

export interface Stat {
  id: number;
  value: number;
  label: string;
}

type StatSource = "rovers" | "years" | "medals" | "manual";

interface StatRecord {
  id: number;
  value: number | null;
  label: string | null;
  /** Missing on CMSes without the field yet: treated as "manual". */
  source?: string | null;
}

const AUTO_LABELS: Record<
  Exclude<StatSource, "manual">,
  { one: string; few: string; many: string }
> = {
  rovers: {
    one: "generacja łazika",
    few: "generacje łazika",
    many: "generacji łazika",
  },
  years: { one: "rok działania", few: "lata działania", many: "lat działania" },
  medals: { one: "medal", few: "medale", many: "medali" },
};

function toSource(value: string | null | undefined): StatSource {
  return value === "rovers" || value === "years" || value === "medals"
    ? value
    : "manual";
}

/** Counts behind the automatic stats, fetched only when a stat needs them. */
async function autoValue(source: Exclude<StatSource, "manual">) {
  switch (source) {
    case "rovers": {
      const rovers = await getRovers();
      return rovers.length > 0 ? rovers.length : null;
    }
    case "medals": {
      const achievements = await getAchievements();
      return achievements.length > 0
        ? tallyAchievements(achievements).podium
        : null;
    }
    case "years": {
      const { founded_year: foundedYear } = await getGeneralInfo();
      return foundedYear == null
        ? null
        : new Date().getFullYear() - foundedYear;
    }
  }
}

/**
 * Stats in CMS order. Automatic ones are counted from rovers, achievements (podium
 * places, as on /successes) and the founding year, so they never go out of date;
 * when a count is unavailable the value typed in the CMS is used instead.
 */
export async function getStats(): Promise<Stat[]> {
  return directusQuery(
    "stats",
    async () => {
      const records = (await directus.request(
        // "*" so a CMS without the `source` field still answers.
        readItems("stats", { fields: ["*"], sort: ["sort"] }),
      )) as StatRecord[];

      const stats = await Promise.all(
        records.map(async (record): Promise<Stat | null> => {
          const source = toSource(record.source);
          if (source === "manual") {
            const label = cleanText(record.label);
            return record.value == null || label == null
              ? null
              : { id: record.id, value: record.value, label };
          }
          const value = (await autoValue(source)) ?? record.value;
          return value == null
            ? null
            : {
                id: record.id,
                value,
                label: plural(value, AUTO_LABELS[source]),
              };
        }),
      );
      return stats.filter((stat) => stat != null);
    },
    [],
  );
}
