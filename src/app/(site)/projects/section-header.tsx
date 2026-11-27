import { HighlightedText } from "@/components/highlighted-text";
import { Reveal } from "@/components/reveal";
import { cn } from "@/lib/utils";

/** Heading of a /projects section. Both texts come from the CMS and may be empty. */
export function SectionHeader({
  id,
  title,
  intro,
  size = "large",
  className,
}: {
  /** Id of the heading, for the section's aria-labelledby. */
  id: string;
  title: string | null;
  intro: string | null;
  /** "small" fits a narrow column or a minor section. */
  size?: "large" | "small";
  className?: string;
}) {
  if (title == null && intro == null) {
    return null;
  }

  return (
    <Reveal className={cn("max-w-3xl", className)}>
      {title == null ? null : (
        <h2
          id={id}
          className={cn(
            "text-foreground font-bold tracking-tighter text-balance",
            size === "large"
              ? "text-4xl sm:text-5xl lg:text-6xl"
              : "text-3xl sm:text-4xl",
          )}
        >
          <HighlightedText text={title} />
        </h2>
      )}
      {intro == null ? null : (
        <p className="text-muted-foreground mt-5 max-w-xl text-base leading-relaxed sm:text-lg">
          {intro}
        </p>
      )}
    </Reveal>
  );
}
