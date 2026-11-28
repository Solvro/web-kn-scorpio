"use client";

import { motion, useInView } from "motion/react";
import { useRef } from "react";

import { useCountUp } from "@/hooks/use-count-up";

export interface HeroStat {
  value: number;
  label: string;
}

function CountUp({ value }: { value: number }) {
  const reference = useRef<HTMLParagraphElement>(null);
  const active = useInView(reference, { once: true, amount: 0.6 });
  const shown = useCountUp(reference, value, active);
  return (
    <p
      ref={reference}
      className="text-foreground text-4xl font-bold tracking-tighter tabular-nums sm:text-5xl"
    >
      <motion.span>{shown}</motion.span>
    </p>
  );
}

/** Numbers computed from the CMS: how many rovers and projects the club has. */
export function HeroStats({ stats }: { stats: HeroStat[] }) {
  if (stats.length === 0) {
    return null;
  }

  return (
    <dl
      style={{ animationDelay: "0.8s" }}
      className="motion-safe:animate-fade-up mt-10 grid max-w-xl auto-cols-fr grid-flow-col gap-6"
    >
      {stats.map((stat) => (
        // flex-col-reverse + justify-end keeps every number on the same top line,
        // even when labels wrap to a different number of lines
        <div
          key={stat.label}
          className="border-border flex min-w-0 flex-col-reverse justify-end border-l pl-4 sm:pl-6"
        >
          <dt className="text-muted-foreground mt-2 text-xs sm:text-sm">
            {stat.label}
          </dt>
          <dd>
            <CountUp value={stat.value} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
