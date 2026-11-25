import { ProjectsListPage } from "@/components/projects/project-list-page";

export function OtherProjectsClient() {
  return (
    <ProjectsListPage
      title="Inne projekty koła"
      description="Projekty, które realizujemy poza głównymi konstrukcjami łazików."
      filter={{ type: "other" }}
      emptyMessage="Wkrótce pojawią się tu kolejne projekty."
    />
  );
}
