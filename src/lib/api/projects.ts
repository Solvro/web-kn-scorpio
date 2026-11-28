import { readItems } from "@directus/sdk";

import { toParagraphs } from "@/lib/api/rovers";
import { cleanText } from "@/lib/api/text";
import { fileFields, toCmsImage } from "@/lib/cms-image";
import type { CmsFile, CmsImage } from "@/lib/cms-image";
import { directus } from "@/lib/directus";
import { directusQuery } from "@/lib/directus-query";

interface ProjectRecord {
  id: number;
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  details: string | null;
  image: CmsFile | null;
  image_alt: string | null;
  image_fit: string | null;
  link_url: string | null;
  link_label: string | null;
}

/** A project other than a rover (rovers live in the `rovers` collection). */
export interface Project {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  /** Short blurb for the home page tile. */
  description: string;
  /** Full description for /projects, split on blank lines; falls back to the blurb. */
  paragraphs: string[];
  image: CmsImage | null;
  /** "contain" for a logo or graphic: shown whole on a light plate, never cropped. */
  imageFit: "cover" | "contain";
  linkUrl: string | null;
  linkLabel: string | null;
}

export async function getProjects(): Promise<Project[]> {
  return directusQuery(
    "projects",
    async () => {
      const records = (await directus.request(
        readItems("projects", {
          fields: [
            "id",
            "slug",
            "name",
            "tagline",
            "description",
            "details",
            "image_alt",
            "image_fit",
            "link_url",
            "link_label",
            ...fileFields("image"),
          ],
          sort: ["sort"],
          limit: -1,
        }),
      )) as ProjectRecord[];

      return records.map((record) => {
        const description = cleanText(record.description) ?? "";
        const details = toParagraphs(record.details);
        return {
          id: record.id,
          slug: record.slug,
          name: record.name,
          tagline: cleanText(record.tagline) ?? "",
          description,
          paragraphs: details.length > 0 ? details : toParagraphs(description),
          image: toCmsImage(record.image, record.image_alt ?? record.name),
          imageFit: record.image_fit === "contain" ? "contain" : "cover",
          linkUrl: cleanText(record.link_url),
          linkLabel: cleanText(record.link_label),
        };
      });
    },
    [],
  );
}
