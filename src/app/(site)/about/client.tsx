"use client";

import { ArrowRightIcon } from "@phosphor-icons/react";
import type { Route } from "next";
import Image from "next/image";
import Link from "next/link";

import { FullBleedSection } from "@/components/full-bleed-section";
import { HighlightedText } from "@/components/highlighted-text";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import type { AboutPageContent, TimelineEntry } from "@/lib/api/about";
import type { Division } from "@/lib/api/divisions";
import type { Stat } from "@/lib/api/stats";
import { cmsImageLoader } from "@/lib/cms-image";
import { parseHighlights } from "@/lib/highlight";

function SectionHeading({
  title,
  intro,
  fallbackTitle,
}: {
  title: string | null | undefined;
  intro: string | null | undefined;
  fallbackTitle: string;
}) {
  return (
    <Reveal className="max-w-3xl">
      <h2 className="text-foreground text-4xl font-bold tracking-tighter text-balance sm:text-5xl lg:text-6xl">
        <HighlightedText text={title ?? fallbackTitle} />
      </h2>
      {intro == null ? null : (
        <p className="text-muted-foreground mt-5 text-base leading-relaxed sm:text-lg">
          {intro}
        </p>
      )}
    </Reveal>
  );
}

function AboutHero({ hero }: { hero: AboutPageContent["hero"] }) {
  return (
    <section className="grid grid-cols-1 items-center gap-12 px-4 pt-14 pb-16 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:pt-20 lg:pb-24">
      <div className="lg:col-span-6">
        <h1 className="text-foreground motion-safe:animate-fade-up text-5xl leading-[1.05] font-bold tracking-tighter text-balance sm:text-6xl lg:text-7xl">
          <HighlightedText text={hero.title} />
        </h1>
        {hero.intro == null ? null : (
          <p
            style={{ animationDelay: "0.12s" }}
            className="text-muted-foreground motion-safe:animate-fade-up mt-6 max-w-lg text-base leading-relaxed sm:text-lg"
          >
            {hero.intro}
          </p>
        )}
      </div>
      {hero.image == null ? null : (
        <div className="motion-safe:animate-clip-reveal relative aspect-[4/3] overflow-hidden rounded-lg lg:col-span-6">
          <Image
            loader={cmsImageLoader}
            src={hero.image.src}
            alt={hero.image.alt}
            fill
            preload
            fetchPriority="high"
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="motion-safe:animate-zoom-out object-cover"
          />
        </div>
      )}
    </section>
  );
}

function StatsStrip({ stats }: { stats: Stat[] }) {
  if (stats.length === 0) {
    return null;
  }
  return (
    <Reveal className="px-4 sm:px-6">
      <dl className="border-border grid grid-cols-2 gap-y-8 border-y py-10 sm:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))]">
        {stats.map((stat) => (
          <div key={stat.id} className="flex flex-col-reverse">
            <dt className="text-muted-foreground mt-1 text-sm">{stat.label}</dt>
            <dd className="text-foreground text-5xl font-bold tracking-tighter tabular-nums sm:text-6xl">
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>
    </Reveal>
  );
}

function MissionSection({ mission }: { mission: AboutPageContent["mission"] }) {
  if (mission.title == null && mission.paragraphs.length === 0) {
    return null;
  }
  return (
    <section className="grid grid-cols-1 gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-16 lg:py-28">
      <Reveal
        className={mission.image == null ? "lg:col-span-8" : "lg:col-span-7"}
      >
        {mission.title == null ? null : (
          <h2 className="text-foreground text-4xl font-bold tracking-tighter text-balance sm:text-5xl lg:text-6xl">
            <HighlightedText text={mission.title} />
          </h2>
        )}
        <div className="text-muted-foreground mt-6 space-y-5 text-base leading-relaxed sm:text-lg">
          {mission.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </Reveal>
      {mission.image == null ? null : (
        <Reveal delay={120} className="lg:col-span-5">
          <div className="relative aspect-[4/5] overflow-hidden rounded-lg">
            <Image
              loader={cmsImageLoader}
              src={mission.image.src}
              alt={mission.image.alt}
              fill
              sizes="(min-width: 1280px) 520px, (min-width: 1024px) 40vw, 100vw"
              className="object-cover"
            />
          </div>
        </Reveal>
      )}
    </section>
  );
}

function DivisionCard({ division }: { division: Division }) {
  return (
    <>
      <div className="bg-muted relative aspect-[4/3] overflow-hidden rounded-md">
        {division.image == null ? null : (
          <Image
            loader={cmsImageLoader}
            src={division.image.src}
            alt=""
            fill
            sizes="(min-width: 1024px) 240px, 50vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
      </div>
      <h3 className="text-foreground group-hover:text-primary mt-4 text-xl font-bold tracking-tight transition-colors">
        {division.name}
      </h3>
      <p className="text-muted-foreground mt-1.5 text-sm leading-relaxed">
        {division.tagline}
      </p>
    </>
  );
}

function DivisionsSection({
  heading,
  divisions,
  recruitmentAvailable,
}: {
  heading: AboutPageContent["divisions"] | undefined;
  divisions: Division[];
  /** Cards link to /recruitment#<slug> only when that page would render something. */
  recruitmentAvailable: boolean;
}) {
  if (divisions.length === 0) {
    return null;
  }
  return (
    <FullBleedSection className="border-border bg-card border-y py-20 lg:py-28">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <SectionHeading
          title={heading?.title}
          intro={heading?.intro}
          fallbackTitle="Nasze działy"
        />
        <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-5">
          {divisions.map((division, index) => (
            <li key={division.id}>
              <Reveal delay={index * 70}>
                {recruitmentAvailable ? (
                  <Link
                    href={`/recruitment#${division.slug}` as Route}
                    className="group block outline-none"
                  >
                    <DivisionCard division={division} />
                  </Link>
                ) : (
                  <div className="group">
                    <DivisionCard division={division} />
                  </div>
                )}
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </FullBleedSection>
  );
}

function HistorySection({
  heading,
  timeline,
}: {
  heading: AboutPageContent["history"] | undefined;
  timeline: TimelineEntry[];
}) {
  if (timeline.length === 0) {
    return null;
  }
  return (
    <section className="px-4 py-20 sm:px-6 lg:py-28">
      <SectionHeading
        title={heading?.title}
        intro={heading?.intro}
        fallbackTitle="Historia"
      />
      <ol className="mt-12 lg:mt-16">
        {timeline.map((entry) => (
          <li key={entry.id} className="border-border border-t last:border-b">
            <Reveal className="grid grid-cols-1 gap-x-10 gap-y-4 py-8 md:grid-cols-[7rem_1fr] lg:grid-cols-[9rem_1fr_minmax(0,20rem)] lg:py-10">
              <p className="text-primary text-4xl font-bold tracking-tighter tabular-nums lg:text-5xl">
                {entry.year}
              </p>
              <div className="max-w-2xl">
                <h3 className="text-foreground text-2xl font-bold tracking-tight text-balance">
                  {entry.title}
                </h3>
                {entry.text == null ? null : (
                  <p className="text-muted-foreground mt-2 text-base leading-relaxed">
                    {entry.text}
                  </p>
                )}
              </div>
              {entry.image == null ? null : (
                // Natural aspect ratio: rover drawings would lose their wheels to a fixed crop.
                <Image
                  loader={cmsImageLoader}
                  src={entry.image.src}
                  alt={entry.image.alt}
                  width={entry.image.width}
                  height={entry.image.height}
                  sizes="(min-width: 1024px) 320px, (min-width: 768px) 80vw, 100vw"
                  className="h-auto max-h-64 w-full rounded-md object-contain object-left md:col-start-2 md:max-w-md lg:col-start-3 lg:row-start-1 lg:max-w-none"
                />
              )}
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}

function ClosingCta({
  cta,
  recruitmentAvailable,
}: {
  cta: AboutPageContent["cta"];
  recruitmentAvailable: boolean;
}) {
  if (cta.title == null) {
    return null;
  }
  return (
    <FullBleedSection className="bg-primary">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-20 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:py-24">
        <Reveal className="max-w-2xl">
          <h2 className="text-primary-foreground text-4xl leading-[1.05] font-bold tracking-tighter text-balance sm:text-5xl lg:text-6xl">
            {/* The accent colour would vanish on the accent background, so highlights render as plain text. */}
            {parseHighlights(cta.title)
              .map((segment) => segment.text)
              .join("")}
          </h2>
          {cta.text == null ? null : (
            <p className="text-primary-foreground/85 mt-5 text-base leading-relaxed sm:text-lg">
              {cta.text}
            </p>
          )}
        </Reveal>
        <Reveal
          delay={150}
          className="flex shrink-0 flex-col gap-3 sm:flex-row"
        >
          {recruitmentAvailable ? (
            <Button
              size="lg"
              className="bg-background text-foreground hover:bg-background/85 h-12 gap-2 px-6 text-base active:scale-[0.98]"
              nativeButton={false}
              render={
                <Link href="/recruitment">
                  Dołącz do koła
                  <ArrowRightIcon
                    aria-hidden
                    weight="bold"
                    className="transition-transform group-hover/button:translate-x-1"
                  />
                </Link>
              }
            />
          ) : null}
          <Button
            size="lg"
            variant="ghost"
            className="text-primary-foreground hover:text-primary-foreground border-primary-foreground/50 h-12 gap-2 border px-6 text-base hover:bg-white/10 active:scale-[0.98]"
            nativeButton={false}
            render={<Link href="/contact">Kontakt</Link>}
          />
        </Reveal>
      </div>
    </FullBleedSection>
  );
}

export function AboutPageClient({
  page,
  timeline,
  stats,
  divisions,
  recruitmentAvailable,
}: {
  page: AboutPageContent | null;
  timeline: TimelineEntry[];
  stats: Stat[];
  divisions: Division[];
  recruitmentAvailable: boolean;
}) {
  return (
    <>
      {page == null ? (
        <h1 className="text-foreground px-4 pt-14 pb-12 text-5xl font-bold tracking-tighter sm:px-6 sm:text-6xl lg:pt-20 lg:text-8xl">
          O nas
        </h1>
      ) : (
        <AboutHero hero={page.hero} />
      )}
      <StatsStrip stats={stats} />
      {page == null ? null : <MissionSection mission={page.mission} />}
      <DivisionsSection
        heading={page?.divisions}
        divisions={divisions}
        recruitmentAvailable={recruitmentAvailable}
      />
      <HistorySection heading={page?.history} timeline={timeline} />
      {page == null ? null : (
        <ClosingCta
          cta={page.cta}
          recruitmentAvailable={recruitmentAvailable}
        />
      )}
    </>
  );
}
