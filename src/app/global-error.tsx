"use client";

import "./globals.css";

/** Last resort: also catches failures in the root layout (e.g. the navbar's own data fetch). */
export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="pl">
      <body className="bg-background text-foreground flex min-h-dvh items-center justify-center px-4">
        <main className="max-w-xl">
          <h1 className="text-4xl font-bold tracking-tighter text-balance sm:text-5xl">
            Strona jest{" "}
            <span className="text-primary">chwilowo niedostępna</span>
          </h1>
          <p className="text-muted-foreground mt-6 text-base leading-relaxed sm:text-lg">
            Nie możemy teraz pobrać danych potrzebnych do działania serwisu.
            Spróbuj ponownie za chwilę.
          </p>
          <button
            type="button"
            onClick={reset}
            className="bg-primary text-primary-foreground mt-8 rounded-lg px-5 py-3 text-sm font-semibold transition-opacity hover:opacity-90"
          >
            Spróbuj ponownie
          </button>
        </main>
      </body>
    </html>
  );
}
