import { readItems } from "@directus/sdk";

import { cleanText } from "@/lib/api/text";
import { fileFields, toCmsImage } from "@/lib/cms-image";
import type { CmsFile, CmsImage } from "@/lib/cms-image";
import { directus } from "@/lib/directus";
import { directusQuery } from "@/lib/directus-query";

interface RoverRecord {
  id: number;
  slug: string;
  name: string;
  glyph: string;
  year: string | null;
  highlight: string;
  description: string;
  image: CmsFile | null;
  category: string | null;
  details: string | null;
  features: string[] | null;
}

export type RoverCategory = "current" | "archive";

export interface Rover {
  id: number;
  slug: string;
  name: string;
  glyph: string;
  year: string | null;
  highlight: string;
  description: string;
  image: CmsImage;
  /** Section on /projects: current rovers are featured, the rest are archive. */
  category: RoverCategory;
  /** Long description split on blank lines; falls back to the short one. */
  paragraphs: string[];
  /** Short feature labels shown next to a current rover (at most 4). */
  features: string[];
}

const MAX_FEATURES = 4;

/** Splits CMS text on blank lines into trimmed, non-empty paragraphs. */
export function toParagraphs(value: string | null): string[] {
  return (value ?? "")
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph !== "");
}

/** Rover generations, oldest first. Rovers without an image are skipped. */
export async function getRovers(): Promise<Rover[]> {
  return directusQuery(
    "rovers",
    async () => {
      const records = (await directus.request(
        readItems("rovers", {
          fields: [
            "id",
            "slug",
            "name",
            "glyph",
            "year",
            "highlight",
            "description",
            "category",
            "details",
            "features",
            ...fileFields("image"),
          ],
          sort: ["sort"],
        }),
      )) as RoverRecord[];

      return records.flatMap((record) => {
        const image = toCmsImage(record.image, record.name);
        if (image == null) {
          return [];
        }
        const details = toParagraphs(record.details);
        return [
          {
            id: record.id,
            slug: record.slug,
            name: record.name,
            glyph: record.glyph,
            year: cleanText(record.year),
            highlight: record.highlight,
            description: record.description,
            image,
            category: record.category === "current" ? "current" : "archive",
            paragraphs:
              details.length > 0 ? details : toParagraphs(record.description),
            features: (record.features ?? [])
              .map((feature) => feature.trim())
              .filter((feature) => feature !== "")
              .slice(0, MAX_FEATURES),
          } satisfies Rover,
        ];
      });
    },
    [],
  );
}
