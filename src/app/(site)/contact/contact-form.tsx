"use client";

import { PaperPlaneTiltIcon } from "@phosphor-icons/react";
import { useState } from "react";
import type { SyntheticEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const TOPICS = [
  { value: "sponsorship", label: "Współpraca i sponsoring" },
  { value: "recruitment", label: "Dołączenie do koła" },
  { value: "media", label: "Media i prasa" },
  { value: "other", label: "Inny temat" },
] as const;

const FIELD = "bg-background/60 h-12 px-4 text-base md:text-base";

function field(data: FormData, name: string): string {
  const value = data.get(name);
  return typeof value === "string" ? value.trim() : "";
}

/**
 * Contact form without a backend: on submit it opens the visitor's mail app
 * with the message addressed to the club and filled in (mailto:).
 */
export function ContactForm({ email }: { email: string }) {
  const [sent, setSent] = useState(false);

  function handleSubmit(event: SyntheticEvent<HTMLFormElement, SubmitEvent>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const topic = TOPICS.find((item) => item.value === field(data, "topic"));
    const name = field(data, "name");
    const subject = `${topic?.label ?? "Wiadomość"} (${name})`;
    const body = [
      field(data, "message"),
      "",
      "--",
      name,
      field(data, "email"),
    ].join("\n");
    globalThis.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }

  return (
    <div className="border-border bg-card rounded-lg border p-6 sm:p-10">
      <h2 className="text-foreground text-3xl font-bold tracking-tighter sm:text-4xl">
        Napisz do <span className="text-primary">nas</span>
      </h2>
      <p className="text-muted-foreground mt-3 max-w-md text-base leading-relaxed">
        Wybierz temat i opisz, w czym możemy pomóc. Wszystkie pola są wymagane.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-7">
        <fieldset>
          <legend className="text-foreground text-sm font-medium">Temat</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {TOPICS.map((topic) => (
              <label
                key={topic.value}
                className="border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground has-checked:border-primary has-checked:bg-primary/10 has-checked:text-foreground has-focus-visible:ring-ring/50 relative cursor-pointer rounded-full border px-4 py-2 text-sm font-medium transition-colors has-focus-visible:ring-3"
              >
                <input
                  type="radio"
                  name="topic"
                  value={topic.value}
                  required
                  className="absolute inset-0 cursor-pointer opacity-0"
                />
                {topic.label}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="contact-name">Imię i nazwisko</Label>
            <Input
              id="contact-name"
              name="name"
              autoComplete="name"
              placeholder="Jan Kowalski"
              required
              className={FIELD}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="contact-email">E-mail</Label>
            <Input
              id="contact-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="jan.kowalski@example.com"
              required
              className={FIELD}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="contact-message">Wiadomość</Label>
          <Textarea
            id="contact-message"
            name="message"
            rows={7}
            required
            placeholder="Opisz swoje pytanie lub propozycję współpracy."
            className="bg-background/60 min-h-44 resize-y px-4 py-3 text-base md:text-base"
          />
        </div>

        <div className="border-border flex flex-col-reverse gap-5 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p
            aria-live="polite"
            className="text-muted-foreground max-w-sm text-xs leading-relaxed"
          >
            {sent ? (
              <>
                Otworzyliśmy Twój program pocztowy z gotową wiadomością. Jeśli
                się nie pojawił, napisz na{" "}
                <a
                  href={`mailto:${email}`}
                  className="text-foreground hover:text-primary underline underline-offset-4"
                >
                  {email}
                </a>
                .
              </>
            ) : (
              <>
                Wiadomość otworzy się w Twoim programie pocztowym, gotowa do
                wysłania na{" "}
                <a
                  href={`mailto:${email}`}
                  className="text-foreground hover:text-primary underline underline-offset-4"
                >
                  {email}
                </a>
                .
              </>
            )}
          </p>
          <Button
            type="submit"
            size="lg"
            className="group/button h-12 shrink-0 gap-2 px-6 text-base active:scale-[0.98]"
          >
            Wyślij wiadomość
            <PaperPlaneTiltIcon
              aria-hidden
              weight="bold"
              className="size-4 transition-transform group-hover/button:translate-x-0.5 group-hover/button:-translate-y-0.5 motion-reduce:transition-none"
            />
          </Button>
        </div>
      </form>
    </div>
  );
}
