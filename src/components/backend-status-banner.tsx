"use client";

import { ServerOffIcon, XIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

const POLL_MS = 30_000; // while everything works
const RETRY_MS = 5000; // while the backend looks down
const FAILURES_TO_SHOW = 2; // avoids flashing the banner on a single hiccup

async function isBackendUp(): Promise<boolean> {
  try {
    const response = await fetch("/api/health", { cache: "no-store" });
    return response.ok;
  } catch {
    return false;
  }
}

/** Non-blocking notice shown when the site cannot reach its backend. Mount once in the root layout. */
export function BackendStatusBanner() {
  const [down, setDown] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let failures = 0;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const run = async () => {
      // Skip when the tab is hidden or the visitor is offline: that says nothing about the backend.
      if (document.visibilityState === "visible" && navigator.onLine) {
        const ok = await isBackendUp();
        if (cancelled) {
          return;
        }
        if (ok) {
          failures = 0;
          setDown(false);
          setDismissed(false);
        } else {
          failures += 1;
          if (failures >= FAILURES_TO_SHOW) {
            setDown(true);
          }
        }
      }
      timer = setTimeout(() => void run(), failures > 0 ? RETRY_MS : POLL_MS);
    };

    void run();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  return (
    <AnimatePresence>
      {down && !dismissed ? (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="border-border bg-card fixed inset-x-4 bottom-4 z-50 flex gap-3 rounded-xl border p-4 shadow-lg sm:inset-x-auto sm:right-4 sm:w-96"
        >
          <div className="bg-destructive/10 text-destructive border-destructive/20 h-fit rounded-lg border p-2">
            <ServerOffIcon aria-hidden className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-foreground text-sm font-semibold">
              Problem z połączeniem z serwerem
            </p>
            <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
              Nie możemy teraz pobrać aktualnych danych, więc część treści może
              być nieaktualna lub niedostępna. Próbujemy ponownie automatycznie.
            </p>
          </div>
          <button
            type="button"
            aria-label="Zamknij komunikat"
            onClick={() => {
              setDismissed(true);
            }}
            className="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 h-fit rounded-md p-1 transition-colors outline-none focus-visible:ring-2"
          >
            <XIcon aria-hidden className="size-4" />
          </button>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
