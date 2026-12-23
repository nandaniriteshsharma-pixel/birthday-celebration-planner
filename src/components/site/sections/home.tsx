import { Link } from "@tanstack/react-router";
import type { CSSProperties } from "react";
import { items, pagePaths, text, type PageSlug } from "@/lib/site";
import { BirthdayCake } from "../birthday-cake";
import { SectionLabel } from "../chrome";
import { Polaroid } from "../polaroid";
import { HiddenSeal } from "../seals";
import { photoFrom, useSite } from "../site-context";
import { VideoFeature } from "../video-feature";
import type { SectionProps } from "./types";

// The five fixed spots of the collage. The dashboard fills them in this order.
const spots = [
  {
    aspect: "aspect-[4/5]",
    rotate: -5,
    pos: "left-[0%] top-[4%] w-[44%] sm:w-[40%] z-[2]",
    tape: true,
  },
  { aspect: "aspect-[3/2]", rotate: 4, pos: "right-[0%] top-[0%] w-[54%] z-[1]", tape: false },
  {
    aspect: "aspect-square",
    rotate: 7,
    pos: "left-[36%] top-[33%] w-[34%] sm:w-[30%] z-[4]",
    tape: true,
  },
  { aspect: "aspect-[3/2]", rotate: -3, pos: "left-[2%] bottom-[0%] w-[52%] z-[3]", tape: false },
  { aspect: "aspect-[4/5]", rotate: 5, pos: "right-[2%] bottom-[2%] w-[38%] z-[5]", tape: false },
] as const;

export function Hero({ section }: SectionProps) {
  const { media, sections } = useSite();
  const c = section.content;
  const collage = items(c, "collage");
  const hasCake = sections.some((s) => s.type === "cake");
  return (
    <section className="relative mx-auto max-w-7xl px-5 pt-10 md:px-10 md:pt-16">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[32rem] bg-(image:--glow-bronze)" />
      <div className="relative grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-10">
        <div>
          <p className="reveal flex items-center gap-4 text-[0.66rem] uppercase tracking-[0.3em] text-primary sm:tracking-[0.45em]">
            <span className="h-px w-10 shrink-0 bg-primary" />
            {text(c, "kicker")}
          </p>
          <h1
            className="reveal mt-6 font-display text-[4.2rem] font-medium leading-[0.86] [overflow-wrap:anywhere] sm:text-8xl xl:text-[8.5rem]"
            style={{ "--d": "120ms" } as CSSProperties}
          >
            {text(c, "headline_line1")}
            <br />
            <span className="italic text-primary">{text(c, "headline_accent")}</span>
            <br />
            {text(c, "headline_line3")}
          </h1>
          <p
            className="reveal mt-6 font-hand text-3xl text-primary sm:text-4xl"
            style={{ "--d": "280ms", "--r": "-2deg" } as CSSProperties}
          >
            {text(c, "handwritten")}
          </p>
          <p
            className="reveal mt-6 max-w-md whitespace-pre-line text-lg text-muted-foreground"
            style={{ "--d": "380ms" } as CSSProperties}
          >
            {text(c, "body")}
          </p>
          <div
            className="reveal mt-9 flex flex-wrap items-center gap-x-8 gap-y-4"
            style={{ "--d": "460ms" } as CSSProperties}
          >
            {text(c, "primary_button_label") ? (
              <Link
                to="/memories"
                className="bg-primary px-7 py-3.5 text-[0.7rem] uppercase tracking-[0.32em] text-primary-foreground transition-colors hover:bg-paper"
              >
                {text(c, "primary_button_label")}
              </Link>
            ) : null}
            {hasCake && text(c, "secondary_link_label") ? (
              <a
                href="#cake"
                className="border-b border-primary pb-1 font-display text-xl italic text-foreground transition-colors hover:text-primary"
              >
                {text(c, "secondary_link_label")}
              </a>
            ) : null}
          </div>
        </div>

        <div className="relative mx-auto aspect-[10/11] w-full max-w-2xl sm:aspect-[10/9]">
          {spots.map((spot, i) => {
            const slot = collage[i];
            const photo = photoFrom(media, slot?.["media_id"]);
            if (!photo) return null;
            return (
              <div
                key={spot.pos}
                className={`reveal absolute ${spot.pos}`}
                style={{ "--d": `${200 + i * 130}ms` } as CSSProperties}
              >
                <Polaroid
                  src={photo.src}
                  alt={text(slot, "alt") || photo.media.alt_text}
                  caption={text(slot, "caption")}
                  aspect={spot.aspect}
                  rotate={spot.rotate}
                  tape={spot.tape}
                  eager={i < 3}
                />
              </div>
            );
          })}
          <p
            className="absolute left-[30%] top-[-7%] z-10 font-hand text-2xl text-primary sm:text-3xl"
            style={{ transform: "rotate(-8deg)" }}
          >
            {text(c, "collage_note")}
          </p>
          {text(c, "ticket_title") ? (
            <div
              className="paper-note absolute right-[6%] top-[42%] z-[6] hidden px-4 py-2 text-center sm:block"
              style={{ "--r": "9deg" } as CSSProperties}
            >
              <p className="text-[0.55rem] uppercase tracking-[0.35em]">
                {text(c, "ticket_small")}
              </p>
              <p className="font-display text-2xl italic leading-none">{text(c, "ticket_title")}</p>
            </div>
          ) : null}
          <HiddenSeal id="home" className="absolute bottom-[38%] right-[44%] z-[7]" />
        </div>
      </div>
    </section>
  );
}

export function Cake({ section, no }: SectionProps) {
  const c = section.content;
  return (
    <section
      id="cake"
      className="relative mx-auto mt-24 max-w-7xl scroll-mt-10 px-5 md:mt-36 md:px-10"
    >
      <SectionLabel no={no}>{text(c, "label")}</SectionLabel>
      <div className="mt-12 grid items-center gap-12 lg:grid-cols-2">
        <div className="order-2 lg:order-1">
          <BirthdayCake name={text(c, "cake_name")} />
        </div>
        <div className="order-1 lg:order-2">
          <h2 className="font-display text-5xl font-medium leading-[0.95] sm:text-7xl">
            {text(c, "heading")}
            <span className="block italic text-primary">{text(c, "heading_accent")}</span>
          </h2>
          <p className="mt-6 max-w-md whitespace-pre-line text-lg text-muted-foreground">
            {text(c, "body")}
          </p>
          <p
            className="mt-6 font-hand text-3xl text-primary"
            style={{ transform: "rotate(-1.5deg)" }}
          >
            {text(c, "handwritten")}
          </p>
        </div>
      </div>
    </section>
  );
}

export function Film({ section, no }: SectionProps) {
  const c = section.content;
  return (
    <section className="relative mx-auto mt-24 max-w-7xl px-5 md:mt-36 md:px-10">
      <SectionLabel no={no}>{text(c, "label")}</SectionLabel>
      <div className="mx-auto mt-12 max-w-3xl text-center">
        <h2 className="text-balance font-display text-5xl font-medium leading-[0.95] sm:text-7xl">
          {text(c, "heading")}{" "}
          <span className="italic text-primary">{text(c, "heading_accent")}</span>
        </h2>
        {text(c, "body") ? (
          <p className="mt-5 whitespace-pre-line text-lg text-muted-foreground">
            {text(c, "body")}
          </p>
        ) : null}
      </div>
      <div className="mt-12">
        <VideoFeature
          key={text(c, "video_id")}
          videoId={text(c, "video_id")}
          eyebrow={text(c, "eyebrow")}
          reelLabel={text(c, "reel_label")}
        />
      </div>
    </section>
  );
}

export function Chapters({ section, no }: SectionProps) {
  const c = section.content;
  return (
    <section className="relative mx-auto mt-24 max-w-7xl px-5 md:mt-36 md:px-10">
      <SectionLabel no={no}>{text(c, "label")}</SectionLabel>
      <div className="mt-12 grid gap-px bg-border md:grid-cols-3">
        {items(c, "cards").map((card) => (
          <Link
            key={text(card, "page_slug")}
            to={pagePaths[text(card, "page_slug") as PageSlug] ?? "/"}
            className="group flex flex-col bg-background p-8 transition-colors hover:bg-card md:p-10"
          >
            <span className="font-display text-6xl italic text-primary/60 transition-colors group-hover:text-primary">
              {text(card, "numeral")}
            </span>
            <span className="mt-8 font-display text-4xl leading-none">{text(card, "title")}</span>
            <span className="mt-4 text-muted-foreground">{text(card, "line")}</span>
            <span className="mt-8 text-[0.66rem] uppercase tracking-[0.35em] text-primary">
              {text(c, "link_label")}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
