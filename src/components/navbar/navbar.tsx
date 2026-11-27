import type { NavProjectsData } from "@/lib/api/nav-projects";

import { NavbarClient } from "./navbar-client";

export function Navbar({
  recruitmentAvailable,
  projects,
}: {
  recruitmentAvailable: boolean;
  projects: NavProjectsData;
}) {
  return (
    <NavbarClient
      recruitmentAvailable={recruitmentAvailable}
      projects={projects}
    />
  );
}
