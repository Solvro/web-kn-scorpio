import { PageHeader } from "@/components/projects/page-header";

export function ProjectClient({ project }: { project: any }) {
  return (
    <main className="container mx-auto px-4 py-12">
      <PageHeader title={project.title} description={project.tagline} />
      {/* TEMPORARY: the detail template (hero, specs, gallery) comes in step 4 */}
    </main>
  );
}
