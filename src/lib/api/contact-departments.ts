import { readItems } from "@directus/sdk";

import { directus } from "@/lib/directus";
import { directusQuery } from "@/lib/directus-query";

export interface ContactDepartment {
  id: string;
  role: string;
  name: string;
  email: string;
  description: string;
}

export async function getContactDepartments() {
  return directusQuery(
    "contact_departments",
    async () => {
      return (await directus.request(
        readItems("contact_departments", {
          fields: ["id", "role", "name", "email", "description"],
        }),
      )) as ContactDepartment[];
    },
    [],
  );
}
