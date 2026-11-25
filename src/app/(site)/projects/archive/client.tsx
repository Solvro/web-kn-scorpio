import { ProjectsListPage } from "@/components/projects/project-list-page";

export function ArchiveClient() {
  return (
    <ProjectsListPage
      title="Archiwum łazików"
      description="Wcześniejsze generacje łazików i konstrukcje, które zbudowały nasze doświadczenie."
      filter={{ status: "archived" }}
      emptyMessage="Archiwum jest w trakcie uzupełniania."
    />
  );
}
