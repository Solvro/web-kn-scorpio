import type { Metadata } from "next";
import { Space_Grotesk } from "next/font/google";

import { BackendStatusBanner } from "@/components/backend-status-banner";
import { QueryProvider } from "@/lib/query-client";

import "./globals.css";

const space_grotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "KN SCORPIO",
    template: "%s | KN SCORPIO",
  },
  description: "Koło Naukowe Off-Road SCORPIO na Politechnice Wrocławskiej.",
};

// Root layout: only what every page needs, including 404 and error screens.
// The navbar and footer live in app/(site)/layout.tsx.
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pl" className="overscroll-y-none">
      <body className={`${space_grotesk.variable} font-sans antialiased`}>
        <QueryProvider>{children}</QueryProvider>
        <BackendStatusBanner />
      </body>
    </html>
  );
}
