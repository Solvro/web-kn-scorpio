import { readItems, readSingleton } from "@directus/sdk";

import { cleanText } from "@/lib/api/text";
import { fileFields, toCmsImage } from "@/lib/cms-image";
import type { CmsFile, CmsImage } from "@/lib/cms-image";
import { directus } from "@/lib/directus";
import { directusQuery } from "@/lib/directus-query";

interface AboutPageRecord {
  hero_title: string | null;
  hero_intro: string | null;
  hero_image: CmsFile | null;
  hero_image_alt: string | null;
  mission_title: string | null;
  mission_text: string | null;
  mission_image: CmsFile | null;
  mission_image_alt: string | null;
  divisions_title: string | null;
  divisions_intro: string | null;
  history_title: string | null;
  history_intro: string | null;
  cta_title: string | null;
  cta_text: string | null;
}

interface SectionHeading {
  title: string | null;
  intro: string | null;
}

export interface AboutPageContent {
  hero: { title: string; intro: string | null; image: CmsImage | null };
  mission: {
    title: string | null;
    paragraphs: string[];
    image: CmsImage | null;
  };
  divisions: SectionHeading;
  history: SectionHeading;
  cta: { title: string | null; text: string | null };
}

function toParagraphs(value: string | null | undefined): string[] {
  return (value ?? "")
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph !== "");
}

/** The "O nas" singleton; null when it is missing or has no hero title (the page then shows a plain heading). */
export async function getAboutPage(): Promise<AboutPageContent | null> {
  return directusQuery(
    "about_page",
    async () => {
      const page = (await directus.request(
        readSingleton("about_page", {
          fields: [
            "*",
            ...fileFields("hero_image"),
            ...fileFields("mission_image"),
          ],
        }),
      )) as AboutPageRecord | null;
      const heroTitle = cleanText(page?.hero_title);
      if (page == null || heroTitle == null) {
        return null;
      }
      return {
        hero: {
          title: heroTitle,
          intro: cleanText(page.hero_intro),
          image: toCmsImage(page.hero_image, cleanText(page.hero_image_alt)),
        },
        mission: {
          title: cleanText(page.mission_title),
          paragraphs: toParagraphs(page.mission_text),
          image: toCmsImage(
            page.mission_image,
            cleanText(page.mission_image_alt),
          ),
        },
        divisions: {
          title: cleanText(page.divisions_title),
          intro: cleanText(page.divisions_intro),
        },
        history: {
          title: cleanText(page.history_title),
          intro: cleanText(page.history_intro),
        },
        cta: {
          title: cleanText(page.cta_title),
          text: cleanText(page.cta_text),
        },
      };
    },
    null,
  );
}

interface TimelineRecord {
  id: number;
  year: number | null;
  title: string | null;
  text: string | null;
  image: CmsFile | null;
  image_alt: string | null;
}

export interface TimelineEntry {
  id: number;
  year: number;
  title: string;
  text: string | null;
  image: CmsImage | null;
}

/** History entries for the "O nas" timeline, oldest first. */
export async function getAboutTimeline(): Promise<TimelineEntry[]> {
  return directusQuery(
    "about_timeline",
    async () => {
      const records = (await directus.request(
        readItems("about_timeline", {
          fields: [
            "id",
            "year",
            "title",
            "text",
            "image_alt",
            ...fileFields("image"),
          ],
          sort: ["year", "sort"],
          limit: -1,
        }),
      )) as TimelineRecord[];

      const entries: TimelineEntry[] = [];
      for (const record of records) {
        const title = cleanText(record.title);
        if (record.year == null || title == null) {
          continue;
        }
        entries.push({
          id: record.id,
          year: record.year,
          title,
          text: cleanText(record.text),
          image: toCmsImage(record.image, record.image_alt, title),
        });
      }
      return entries;
    },
    [],
  );
}
