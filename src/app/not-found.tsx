"use client";

import { ArrowRightIcon } from "lucide-react";
import { MotionConfig, motion } from "motion/react";
import type { Route } from "next";
import Link from "next/link";

const SUGGESTIONS = [
  { href: "/news", label: "Aktualności" },
  { href: "/team", label: "Zespół" },
  { href: "/projects", label: "Projekty" },
  { href: "/contact", label: "Kontakt" },
];

/**
 * Shown for unknown URLs and whenever a page calls notFound().
 * Lives at the app root, outside the (site) route group, so it has no navbar or footer.
 */
export default function NotFound() {
  return (
    <MotionConfig reducedMotion="user">
      <main className="relative isolate flex min-h-dvh items-center overflow-hidden py-16">
        {/* Soft glow that fades out inside the section, same as the other heroes */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black_45%,transparent)]"
        >
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_30%_70%_at_30%_35%,var(--color-primary),transparent)] opacity-15" />
        </div>

        <div className="container mx-auto grid grid-cols-1 items-center gap-12 px-4 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h1 className="text-foreground text-5xl leading-[1.1] font-bold tracking-tighter text-balance sm:text-6xl lg:text-7xl">
              <span className="block overflow-hidden pb-[0.1em]">
                <motion.span
                  className="block"
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                >
                  Zgubiliśmy
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-[0.1em]">
                <motion.span
                  className="text-primary block"
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.7, delay: 0.12, ease: "easeOut" }}
                >
                  trop
                </motion.span>
              </span>
            </h1>

            <motion.p
              className="text-muted-foreground mt-6 max-w-lg text-base leading-relaxed sm:text-lg"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.35, ease: "easeOut" }}
            >
              Strona, której szukasz, nie istnieje albo została przeniesiona.
              Sprawdź, czy adres jest poprawny, albo wróć do jednej z sekcji
              poniżej.
            </motion.p>

            <motion.div
              className="mt-8"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5, ease: "easeOut" }}
            >
              <Link
                href="/"
                className="group bg-primary text-primary-foreground focus-visible:ring-ring/50 inline-flex min-h-12 items-center gap-2 rounded-lg px-6 text-sm font-semibold transition-opacity outline-none hover:opacity-90 focus-visible:ring-2"
              >
                Wróć na stronę główną
                <ArrowRightIcon
                  aria-hidden
                  className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                />
              </Link>

              <nav aria-label="Przydatne strony" className="mt-8">
                <ul className="text-muted-foreground flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                  {SUGGESTIONS.map((suggestion) => (
                    <li key={suggestion.href}>
                      <Link
                        href={suggestion.href as Route}
                        className="hover:text-primary focus-visible:text-primary underline-offset-4 transition-colors outline-none hover:underline focus-visible:underline"
                      >
                        {suggestion.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </motion.div>
          </div>

          {/* Decorative number, hidden from screen readers (the heading says it all) */}
          <motion.p
            aria-hidden
            className="text-foreground/[0.06] -order-1 text-[9rem] leading-none font-bold tracking-tighter tabular-nums select-none sm:text-[13rem] lg:order-none lg:col-span-5 lg:text-[18rem]"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.2, ease: "easeOut" }}
          >
            404
          </motion.p>
        </div>
      </main>
    </MotionConfig>
  );
}
