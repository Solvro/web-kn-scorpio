import { readItems } from "@directus/sdk";

import { cleanText } from "@/lib/api/text";
import { directus, getDirectusAssetUrl } from "@/lib/directus";
import { directusQuery } from "@/lib/directus-query";

export type TeamGroup =
  | "management"
  | "advisor"
  | "construction"
  | "electronics"
  | "software"
  | "science"
  | "marketing";

export interface TeamPhoto {
  src: string;
  alt: string;
}

/** What the page and components receive. */
export interface TeamMemberData {
  id: string;
  name: string;
  role: string | null;
  group: TeamGroup;
  photo: TeamPhoto | null;
  photo_hover: TeamPhoto | null;
}

/** A row as Directus returns it: file fields are bare file ids. */
interface DirectusTeamMember {
  id: string | number;
  name: string;
  role: string | null;
  group: TeamGroup;
  photo: string | null;
  photo_hover: string | null;
}

function toPhoto(fileId: string | null, alt: string): TeamPhoto | null {
  return fileId == null ? null : { src: getDirectusAssetUrl(fileId), alt };
}

export async function getTeamMembers(): Promise<TeamMemberData[]> {
  return directusQuery(
    "team",
    async () => {
      const items = (await directus.request(
        readItems("team_members", {
          fields: ["id", "name", "role", "group", "photo", "photo_hover"],
          filter: { status: { _eq: "published" } },
          limit: -1,
        }),
      )) as DirectusTeamMember[];

      return items.map((member) => ({
        id: String(member.id),
        name: member.name,
        role: member.role,
        group: member.group,
        photo: toPhoto(member.photo, member.name),
        photo_hover: toPhoto(member.photo_hover, member.name),
      }));
    },
    [],
  );
}

/** A management member or academic advisor on /contact, with their contact details. */
export interface ContactPerson {
  id: string;
  name: string;
  role: string | null;
  phone: string | null;
  email: string | null;
  web: string | null;
  /** Asset URL of the team photo, or null for the placeholder icon. */
  avatar: string | null;
}

interface DirectusContactPerson {
  id: string | number;
  name: string;
  role?: string | null;
  photo?: string | null;
  phone?: string | null;
  email?: string | null;
  web?: string | null;
}

/**
 * People of one team group with their contact details, in team order. The same
 * records as /team, so names, roles and photos are entered once.
 */
export async function getContactPeople(
  group: Extract<TeamGroup, "management" | "advisor">,
): Promise<ContactPerson[]> {
  return directusQuery(
    "team",
    async () => {
      const items = (await directus.request(
        readItems("team_members", {
          // "*" so a CMS without the contact fields yet (phone, email, web) still answers.
          fields: ["*"],
          filter: { status: { _eq: "published" }, group: { _eq: group } },
          sort: ["id"],
          limit: -1,
        }),
      )) as DirectusContactPerson[];

      return items.map((person) => ({
        id: String(person.id),
        name: person.name.trim(),
        role: cleanText(person.role),
        phone: cleanText(person.phone),
        email: cleanText(person.email),
        web: cleanText(person.web),
        avatar: person.photo == null ? null : getDirectusAssetUrl(person.photo),
      }));
    },
    [],
  );
}
