import { readSingleton } from "@directus/sdk";

import { cleanText } from "@/lib/api/text";
import { fileFields, toCmsImage } from "@/lib/cms-image";
import type { CmsFile, CmsImage } from "@/lib/cms-image";
import { directus } from "@/lib/directus";
import { directusQuery } from "@/lib/directus-query";

interface ProjectsPageRecord {
  hero_title: string | null;
  hero_intro: string | null;
  hero_image: CmsFile | null;
  hero_image_alt: string | null;
  rovers_title: string | null;
  rovers_intro: string | null;
  archive_title: string | null;
  archive_intro: string | null;
  other_title: string | null;
  other_intro: string | null;
  archive_page_title: string | null;
  archive_page_intro: string | null;
}

/** Heading and optional intro of one section; both can be left empty in the CMS. */
export interface ProjectsSectionCopy {
  title: string | null;
  intro: string | null;
}

export interface ProjectsPageContent {
  hero: { title: string; intro: string | null; image: CmsImage | null };
  rovers: ProjectsSectionCopy;
  archive: ProjectsSectionCopy;
  other: ProjectsSectionCopy;
  /** Heading of the /projects/archive page. */
  archivePage: ProjectsSectionCopy;
}

export async function getProjectsPage(): Promise<ProjectsPageContent | null> {
  return directusQuery(
    "projects_page",
    async () => {
      const page = (await directus.request(
        readSingleton("projects_page", {
          fields: ["*", ...fileFields("hero_image")],
        }),
      )) as ProjectsPageRecord | null;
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
        rovers: {
          title: cleanText(page.rovers_title),
          intro: cleanText(page.rovers_intro),
        },
        archive: {
          title: cleanText(page.archive_title),
          intro: cleanText(page.archive_intro),
        },
        other: {
          title: cleanText(page.other_title),
          intro: cleanText(page.other_intro),
        },
        archivePage: {
          title: cleanText(page.archive_page_title),
          intro: cleanText(page.archive_page_intro),
        },
      };
    },
    null,
  );
}
