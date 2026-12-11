import type { Metadata } from "next";

import { ContactPageClient } from "./client";

export const metadata: Metadata = {
  title: "Kontakt",
  description:
    "Skontaktuj się z Kołem Naukowym Off-Road SCORPIO na Politechnice Wrocławskiej.",
};

// Same as the other CMS pages: static, refreshed from the CMS at most every 5 minutes.
export const revalidate = 300;

export default function ContactPage() {
  return <ContactPageClient />;
}
