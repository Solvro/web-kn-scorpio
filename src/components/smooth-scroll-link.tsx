"use client";

import type { ComponentProps, MouseEvent } from "react";

import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

/**
 * In-page link (`#id`) that glides to its target instead of jumping. Without
 * JavaScript, or with reduced motion, it behaves as a plain anchor jump. The
 * target keeps its own `scroll-mt-*` offset for the sticky navbar and gets focus,
 * so keyboard and screen reader users continue from there.
 */
export function SmoothScrollLink({
  targetId,
  onClick,
  children,
  ...props
}: Omit<ComponentProps<"a">, "href"> & { targetId: string }) {
  const reduce = usePrefersReducedMotion();

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    // Let modified clicks (new tab etc.) through untouched.
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    const target = document.querySelector<HTMLElement>(
      `#${CSS.escape(targetId)}`,
    );
    if (target == null) {
      return;
    }
    event.preventDefault();
    target.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "start",
    });
    globalThis.history.pushState(null, "", `#${targetId}`);
    target.focus({ preventScroll: true });
  }

  return (
    <a href={`#${targetId}`} onClick={handleClick} {...props}>
      {children}
    </a>
  );
}
