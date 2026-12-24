import { useState, type CSSProperties } from "react";
import { sealLetter, text } from "@/lib/site";
import { cn } from "@/lib/utils";
import { SectionLabel } from "../chrome";
import { Polaroid } from "../polaroid";
import { HiddenSeal } from "../seals";
import { photoFrom, useSite } from "../site-context";
import type { SectionProps } from "./types";

const tilts = [-2.5, 1.8, -1.2, 2.6, -1.8, 1.2];

export function GuestbookNotes({ section, no }: SectionProps) {
  const { guestbook_entries } = useSite();
  return (
    <section className="relative mx-auto mt-16 max-w-7xl px-5 md:mt-24 md:px-10">
      <SectionLabel no={no}>{text(section.content, "label")}</SectionLabel>
      <div className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {guestbook_entries.map((n, i) => (
          <article
            key={n.id}
            className={cn(
              "paper-note reveal relative self-start px-7 pb-7 pt-9",
              i % 3 === 1 && "lg:mt-10",
              i % 3 === 2 && "lg:-mt-4",
            )}
            style={
              {
                "--r": `${tilts[i % tilts.length] ?? 0}deg`,
                "--d": `${(i % 9) * 90}ms`,
              } as CSSProperties
            }
          >
            {i % 2 === 0 ? (
              <span
                className="tape"
                style={{ "--tr": `${i % 4 === 0 ? -4 : 5}deg` } as CSSProperties}
                aria-hidden="true"
              />
            ) : (
              <span
                className="absolute left-1/2 top-3 size-3 -translate-x-1/2 rounded-full bg-bronze-deep shadow-[0_2px_3px_oklch(0_0_0/40%)]"
                aria-hidden="true"
              />
            )}
            <p className="font-display text-6xl leading-none text-bronze-deep" aria-hidden="true">
              “
            </p>
            <p className="-mt-4 whitespace-pre-line font-display text-2xl leading-snug [overflow-wrap:anywhere]">
              {n.message}
            </p>
            <p className="mt-6 font-hand text-3xl leading-none text-bronze-deep">
              — {n.author_name}
            </p>
            {n.relation ? (
              <p className="mt-1.5 text-[0.62rem] uppercase tracking-[0.3em] text-ink-soft">
                {n.relation}
              </p>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  );
}

export function GuestbookPhotos({ section, no }: SectionProps) {
  const { guestbook_photos, media } = useSite();
  return (
    <section className="relative mx-auto mt-24 max-w-7xl px-5 md:mt-32 md:px-10">
      <SectionLabel no={no}>{text(section.content, "label")}</SectionLabel>
      <div className="relative mt-14 grid grid-cols-2 items-center gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-0">
        {guestbook_photos.map((p, i) => {
          const photo = photoFrom(media, p.media_id);
          if (!photo) return null;
          const spot = i % 4;
          return (
            <div
              key={p.id}
              className={cn(
                "relative",
                spot % 2 === 1 ? "md:-ml-6 md:mt-16" : "md:-mr-2",
                spot === 2 && "md:-ml-4 md:-mt-10",
              )}
              style={{ zIndex: spot + 1 }}
            >
              <Polaroid
                src={photo.src}
                alt={photo.media.alt_text || p.caption}
                caption={p.caption}
                aspect={p.aspect}
                rotate={[-4, 3, -2, 5][spot] ?? 0}
                tape={i % 2 === 0}
              />
            </div>
          );
        })}
        <HiddenSeal id="guestbook" className="absolute -bottom-10 right-2" />
      </div>
    </section>
  );
}

/** Challenge 2: a sealed envelope with a secret inside. Optional. */
function SealedEnvelope() {
  const { settings, challenges } = useSite();
  const c = challenges["envelope"];
  const [open, setOpen] = useState(false);
  if (!c) return null;
  return (
    <div className="mx-auto mt-14 max-w-xl">
      <div
        className="paper-note relative px-7 pb-8 pt-10 text-center"
        style={{ "--r": "-1deg", background: "var(--paper-aged)" } as CSSProperties}
      >
        <span className="tape" aria-hidden="true" />
        <p className="text-[0.62rem] uppercase tracking-[0.3em] text-ink-soft sm:tracking-[0.4em]">
          {text(c, "cover_small")}
        </p>
        <p className="mt-3 font-display text-4xl italic leading-none">{text(c, "cover_title")}</p>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="mx-auto mt-6 grid size-16 place-items-center rounded-full bg-bronze-deep font-display text-2xl italic text-paper shadow-(--shadow-photo) transition-transform hover:scale-110"
        >
          <span className="sr-only">{open ? "Close the envelope" : "Break the seal"}</span>
          <span aria-hidden="true">{open ? "×" : sealLetter(c, settings)}</span>
        </button>
        <div
          className={cn(
            "grid transition-all duration-700 ease-out",
            open ? "mt-6 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
          )}
        >
          <div className="overflow-hidden" inert={!open}>
            <p className="whitespace-pre-line font-hand text-3xl leading-snug text-ink-soft">
              {text(c, "letter")}
            </p>
          </div>
        </div>
        {!open ? <p className="mt-4 font-hand text-xl text-ink-soft">{text(c, "hint")}</p> : null}
      </div>
    </div>
  );
}

export function Envelope({ section, no }: SectionProps) {
  const c = section.content;
  if (!useSite().challenges["envelope"]) return null;
  return (
    <section className="relative mx-auto mt-28 max-w-7xl px-5 md:mt-36 md:px-10">
      <SectionLabel no={no}>{text(c, "label")}</SectionLabel>
      <SealedEnvelope />
      {text(c, "footnote") ? (
        <p className="mx-auto mt-14 max-w-md text-center text-sm text-muted-foreground">
          {text(c, "footnote")}
        </p>
      ) : null}
    </section>
  );
}
