"use client";

import { RefreshCwIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";

/**
 * Shown when a page fails to render, typically because the backend did not answer.
 * In production Next hides the original error message from the browser, so we ask
 * /api/health to decide which wording to use.
 */
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();
  const [backendDown, setBackendDown] = useState(false);

  useEffect(() => {
    console.error(error);
    let cancelled = false;
    fetch("/api/health", { cache: "no-store" })
      .then((response) => {
        if (!cancelled) {
          setBackendDown(!response.ok);
        }
      })
      .catch(() => {
        // The visitor is probably offline: keep the generic wording.
      });
    return () => {
      cancelled = true;
    };
  }, [error]);

  const retry = () => {
    startTransition(() => {
      router.refresh();
      reset();
    });
  };

  return (
    <main className="relative isolate flex min-h-dvh items-center overflow-hidden py-16">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black_45%,transparent)]"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_30%_70%_at_30%_35%,var(--color-primary),transparent)] opacity-15" />
      </div>

      <div className="container mx-auto px-4">
        <h1 className="text-foreground max-w-3xl text-4xl leading-[1.1] font-bold tracking-tighter text-balance sm:text-5xl lg:text-6xl">
          {backendDown ? (
            <>
              Nie możemy połączyć się{" "}
              <span className="text-primary">z serwerem</span>
            </>
          ) : (
            <>
              Strona jest{" "}
              <span className="text-primary">chwilowo niedostępna</span>
            </>
          )}
        </h1>
        <p className="text-muted-foreground mt-6 max-w-xl text-base leading-relaxed sm:text-lg">
          {backendDown
            ? "Nie możemy teraz pobrać danych potrzebnych do wyświetlenia tej strony. To problem po naszej stronie. Spróbuj ponownie za chwilę."
            : "Nie udało się załadować tej strony. Spróbuj ponownie, a jeśli problem wraca, wróć za kilka minut."}
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Button onClick={retry}>
            <RefreshCwIcon aria-hidden className="size-4" />
            Spróbuj ponownie
          </Button>
          <Link
            href="/"
            className="text-primary text-sm font-medium underline-offset-4 hover:underline"
          >
            Wróć na stronę główną
          </Link>
        </div>

        {error.digest == null ? null : (
          <p className="text-muted-foreground/70 mt-10 text-xs tabular-nums">
            Kod błędu: {error.digest}
          </p>
        )}
      </div>
    </main>
  );
}
