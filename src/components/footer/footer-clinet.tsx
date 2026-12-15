"use client";

import {
  FacebookLogoIcon,
  HeartIcon,
  InstagramLogoIcon,
  LinkedinLogoIcon,
  YoutubeLogoIcon,
} from "@phosphor-icons/react";
import {
  ArrowRightIcon,
  MailIcon,
  MapPinIcon,
  UserPlusIcon,
} from "lucide-react";
import Link from "next/link";

import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import type { General } from "@/lib/api/general";

interface FooterClientProps {
  /** Hide links to /recruitment when that page would render nothing. */
  recruitmentAvailable: boolean;
  generalInfo: General;
  /** Division names from the CMS, for the "join us" blurb. */
  divisionNames: string[];
}

/** "A, B oraz C" */
function joinPolish(items: string[]): string {
  return items.length <= 1
    ? items.join("")
    : `${items.slice(0, -1).join(", ")} oraz ${items.at(-1) ?? ""}`;
}

export function FooterClient({
  generalInfo,
  recruitmentAvailable,
  divisionNames,
}: FooterClientProps) {
  return (
    <footer className="border-primary bg-background text-foreground relative border-t-2">
      <div className="mx-auto max-w-7xl px-6 py-12 md:py-16">
        <div className="flex flex-col gap-10 lg:flex-row lg:justify-between">
          <div className="max-w-md space-y-4">
            <Logo />
            {(generalInfo.description ?? "") === "" ? null : (
              <p className="text-muted-foreground text-sm leading-relaxed">
                {generalInfo.description}
              </p>
            )}
            <Link
              href="/about"
              className="text-primary group inline-flex items-center gap-1.5 text-sm font-medium"
            >
              Poznaj nas bliżej
              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="flex flex-col gap-10 sm:flex-row sm:gap-16 lg:gap-24">
            <div className="max-w-xs space-y-3">
              <div className="text-primary flex items-center gap-2">
                <UserPlusIcon className="h-5 w-5" />
                <h3 className="text-lg font-bold tracking-wide">
                  Chcesz z nami budować łaziki?
                </h3>
              </div>
              {divisionNames.length === 0 ? null : (
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Poszukujemy pasjonatów do działów:{" "}
                  <strong className="text-foreground font-semibold">
                    {joinPolish(divisionNames)}
                  </strong>
                  .
                </p>
              )}
              {recruitmentAvailable ? (
                <div className="pt-1">
                  <Button
                    size="sm"
                    className="group bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
                    nativeButton={false}
                    render={
                      <Link href="/recruitment">
                        Dołącz do zespołu
                        <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </Link>
                    }
                  />
                </div>
              ) : null}
            </div>

            <div className="space-y-4">
              <h3 className="text-primary text-lg font-bold tracking-wide">
                Kontakt
              </h3>
              <div className="text-muted-foreground space-y-3 text-sm">
                <a
                  href={`mailto:${generalInfo.contact_email}`}
                  className="group hover:text-primary flex items-center gap-2.5 transition-colors"
                >
                  <MailIcon className="text-primary h-4 w-4 shrink-0 transition-transform group-hover:scale-110" />
                  <span className="break-all">{generalInfo.contact_email}</span>
                </a>
                <div className="flex items-start gap-2.5">
                  <MapPinIcon className="text-primary mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    Politechnika Wrocławska
                    <br />
                    Wrocław, Polska
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-3 pt-2">
                {[
                  {
                    icon: FacebookLogoIcon,
                    href: generalInfo.social_fb,
                    label: "Facebook",
                  },
                  {
                    icon: InstagramLogoIcon,
                    href: generalInfo.social_ig,
                    label: "Instagram",
                  },
                  {
                    icon: LinkedinLogoIcon,
                    href: generalInfo.social_ln,
                    label: "LinkedIn",
                  },
                  {
                    icon: YoutubeLogoIcon,
                    href: generalInfo.social_yt,
                    label: "YouTube",
                  },
                ].map(({ icon: Icon, href, label }) => (
                  <a
                    key={label}
                    href={href}
                    aria-label={label}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="border-border bg-card text-muted-foreground hover:border-primary hover:bg-primary hover:text-primary-foreground rounded-full border p-1.5 transition-all duration-300"
                  >
                    <Icon className="size-7" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="border-border bg-card/50 border-t">
        <div className="text-muted-foreground mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-4 text-xs sm:flex-row">
          <p>
            © {new Date().getFullYear()} Koło Naukowe SCORPIO. Wszelkie prawa
            zastrzeżone.
          </p>
          <p>
            Made with{" "}
            <HeartIcon
              weight="fill"
              aria-label="love"
              className="text-primary inline size-3.5 align-[-0.125em]"
            />{" "}
            by{" "}
            <Link
              href="https://solvro.pwr.edu.pl/"
              className="text-primary font-bold hover:underline"
            >
              SOLVRO
            </Link>{" "}
            © {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </footer>
  );
}
