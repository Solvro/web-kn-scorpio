import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProjectClient } from "@/app/(site)/projects/[slug]/client";
import { getProject, getProjectSlugs } from "@/lib/api/projects/api";
import { RESERVED_SLUGS } from "@/lib/api/projects/types";

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParameters() {
  const slugs = getProjectSlugs();
  return slugs
    .filter((s) => !(RESERVED_SLUGS as readonly string[]).includes(s))
    .map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (project == null) {
    return {};
  }

  return {
    title: project.title,
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = getProject(slug);
  if (project == null) {
    notFound();
  }

  return <ProjectClient project={project} />;
}
