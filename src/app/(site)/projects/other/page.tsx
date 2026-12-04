import type { Metadata } from "next";

import { OtherProjectsClient } from "@/app/(site)/projects/other/client";

export const metadata: Metadata = {
  title: "Inne projekty koła",
  description: "Projekty KN Scorpio poza łazikami marsjańskimi.",
};

export default function OtherProjectsPage() {
  return <OtherProjectsClient />;
}
