import type { Metadata } from "next";

import { ArchiveClient } from "@/app/(site)/projects/archive/client";

export const metadata: Metadata = {
  title: "Archiwum łazików",
  description: "Wcześniejsze generacje łazików KN Scorpio.",
};

export default function ArchivePage() {
  return <ArchiveClient />;
}
