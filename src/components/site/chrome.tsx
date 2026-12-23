import { Link } from "@tanstack/react-router";
import type { CSSProperties, ReactNode } from "react";
import { pagePaths, text } from "@/lib/site";
import { useSeals } from "./seals";
import { useSealTotal, useSite } from "./site-context";

function useLinks() {
  return useSite().pages.map((p) => ({ to: pagePaths[p.slug], label: p.nav_label }));
}

export function SiteHeader() {
  const { settings } = useSite();
  const links = useLinks();
  return (
    <header className="relative z-30 border-b border-border">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-3 px-5 py-5 md:flex-row md:justify-between md:px-10">
        <Link to="/" className="group text-center md:text-left">
          <span className="block font-display text-2xl italic leading-none tracking-wide text-foreground">
            {text(settings, "site_name")}{" "}
            <span className="text-primary">{text(settings, "site_name_accent")}</span>
          </span>
          <span className="mt-1 block text-[0.62rem] uppercase tracking-[0.42em] text-muted-foreground">
            {text(settings, "tagline")}
          </span>
        </Link>
        <nav
          aria-label="Pages"
          className="flex max-w-full flex-wrap justify-center gap-x-5 gap-y-2.5 sm:gap-x-6 md:gap-x-9"
        >
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              activeOptions={{ exact: true }}
              className="relative pb-1 text-[0.7rem] uppercase tracking-[0.22em] text-muted-foreground transition-colors hover:text-foreground sm:tracking-[0.28em]"
              activeProps={{
                className:
                  "text-primary after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:bg-primary",
              }}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const { settings, challenges } = useSite();
  const { found } = useSeals();
  const links = useLinks();
  const total = useSealTotal();
  const seals = challenges["seals"];
  return (
    <footer className="relative z-10 mt-24 border-t border-border">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 md:grid-cols-3 md:px-10">
        <div>
          <p className="font-display text-3xl italic">{text(settings, "footer_title")}</p>
          <p className="mt-2 max-w-xs text-sm text-muted-foreground">
            {text(settings, "footer_text")}
          </p>
        </div>
        {seals && total > 0 ? (
          <div className="md:text-center">
            <p className="text-[0.62rem] uppercase tracking-[0.4em] text-muted-foreground">
              {text(seals, "label")}
            </p>
            <p className="mt-2 font-hand text-2xl text-primary" aria-live="polite">
              {found.length >= total
                ? text(seals, "complete")
                : text(seals, "progress")
                    .replace("{found}", String(found.length))
                    .replace("{total}", String(total))}
            </p>
          </div>
        ) : (
          <div />
        )}
        <nav aria-label="Footer" className="flex flex-col gap-2 md:items-end">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="font-display text-xl italic text-muted-foreground transition-colors hover:text-primary"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
      <p className="border-t border-border px-5 py-5 text-center text-[0.62rem] uppercase tracking-[0.4em] text-muted-foreground">
        {text(settings, "footer_bottom")}
      </p>
    </footer>
  );
}

export function PageIntro({
  kicker,
  title,
  note,
  children,
}: {
  kicker?: string;
  title: ReactNode;
  note?: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative mx-auto max-w-7xl px-5 pt-14 md:px-10 md:pt-24">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-(image:--glow-bronze)" />
      {kicker ? (
        <p className="reveal text-[0.68rem] uppercase tracking-[0.45em] text-primary">{kicker}</p>
      ) : null}
      <h1
        className="reveal mt-5 max-w-5xl font-display text-6xl font-medium leading-[0.92] sm:text-7xl lg:text-8xl"
        style={{ "--d": "120ms" } as CSSProperties}
      >
        {title}
      </h1>
      {note ? (
        <p
          className="reveal mt-5 font-hand text-3xl text-primary"
          style={{ "--d": "260ms", "--r": "-1.5deg" } as CSSProperties}
        >
          {note}
        </p>
      ) : null}
      {children ? (
        <div
          className="reveal mt-6 max-w-xl text-lg text-muted-foreground"
          style={{ "--d": "340ms" } as CSSProperties}
        >
          {children}
        </div>
      ) : null}
    </section>
  );
}

export function SectionLabel({ no, children }: { no: string; children: ReactNode }) {
  return (
    <div className="rule-ornament">
      <span className="whitespace-nowrap text-[0.66rem] uppercase tracking-[0.4em]">
        <span className="font-display text-base italic normal-case tracking-normal">{no}</span>
        <span className="mx-3 opacity-50">/</span>
        {children}
      </span>
    </div>
  );
}
