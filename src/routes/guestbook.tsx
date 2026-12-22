import { createFileRoute } from "@tanstack/react-router";
import { useState, type CSSProperties } from "react";
import { PageIntro, SectionLabel } from "@/components/site/chrome";
import { Polaroid } from "@/components/site/polaroid";
import { HiddenSeal } from "@/components/site/seals";
import { guestNotes, guestPhotos } from "@/lib/content";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/guestbook")({
  head: () => ({
    meta: [
      { title: "The Guestbook — A Little World for Harsh" },
      {
        name: "description",
        content: "Handwritten notes and photographs left for Harsh by friends and family on his birthday.",
      },
      { property: "og:title", content: "The Guestbook — A Little World for Harsh" },
      {
        property: "og:description",
        content: "Notes in the margins and photographs people brought along for Harsh's birthday.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Guestbook,
});

const tilts = [-2.5, 1.8, -1.2, 2.6, -1.8, 1.2];

/** Challenge 2: a sealed envelope with a secret inside. Optional. */
function SealedEnvelope() {
  const [open, setOpen] = useState(false);
  return (
    <div className="mx-auto max-w-xl">
      <div
        className="paper-note relative px-7 pb-8 pt-10 text-center"
        style={{ "--r": "-1deg", background: "var(--paper-aged)" } as CSSProperties}
      >
        <span className="tape" aria-hidden="true" />
        <p className="text-[0.62rem] uppercase tracking-[0.4em] text-ink-soft">
          Private · for the birthday boy
        </p>
        <p className="mt-3 font-display text-4xl italic leading-none">Do not open before cake</p>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="mx-auto mt-6 grid size-16 place-items-center rounded-full bg-bronze-deep font-display text-2xl italic text-paper shadow-(--shadow-photo) transition-transform hover:scale-110"
        >
          <span className="sr-only">{open ? "Close the envelope" : "Break the seal"}</span>
          <span aria-hidden="true">{open ? "×" : "H"}</span>
        </button>
        <div
          className={cn(
            "grid transition-all duration-700 ease-out",
            open ? "mt-6 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
          )}
        >
          <div className="overflow-hidden">
            <p className="font-hand text-3xl leading-snug text-ink-soft">
              you opened it early. of course you did. the secret is: everyone on this page said yes
              in under a minute when we asked them to write to you.
            </p>
          </div>
        </div>
        {!open ? (
          <p className="mt-4 font-hand text-xl text-ink-soft">break the seal, if you dare</p>
        ) : null}
      </div>
    </div>
  );
}

function Guestbook() {
  return (
    <>
      <PageIntro
        kicker="Chapter II"
        title={
          <>
            The <span className="italic text-primary">Guestbook</span>
          </>
        }
        note="everyone signed. some people signed twice."
      >
        <p>
          Notes left in the margins by the people who know you best, and a few photographs they
          brought along as evidence.
        </p>
      </PageIntro>

      <section className="relative mx-auto mt-16 max-w-7xl px-5 md:mt-24 md:px-10">
        <SectionLabel no="i.">Written in ink</SectionLabel>
        <div className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {guestNotes.map((n, i) => (
            <article
              key={n.from}
              className={cn(
                "paper-note reveal relative px-7 pb-7 pt-9",
                i % 3 === 1 && "lg:mt-10",
                i % 3 === 2 && "lg:-mt-4",
              )}
              style={{ "--r": `${tilts[i % tilts.length] ?? 0}deg`, "--d": `${i * 90}ms` } as CSSProperties}
            >
              {i % 2 === 0 ? (
                <span className="tape" style={{ "--tr": `${i % 4 === 0 ? -4 : 5}deg` } as CSSProperties} aria-hidden="true" />
              ) : (
                <span className="absolute left-1/2 top-3 size-3 -translate-x-1/2 rounded-full bg-bronze-deep shadow-[0_2px_3px_oklch(0_0_0/40%)]" aria-hidden="true" />
              )}
              <p className="font-display text-6xl leading-none text-bronze-deep" aria-hidden="true">
                “
              </p>
              <p className="-mt-4 font-display text-2xl leading-snug">{n.text}</p>
              <p className="mt-6 font-hand text-3xl leading-none text-bronze-deep">— {n.from}</p>
              <p className="mt-1 text-[0.6rem] uppercase tracking-[0.35em] text-ink-soft">
                {n.relation}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="relative mx-auto mt-24 max-w-7xl px-5 md:mt-32 md:px-10">
        <SectionLabel no="ii.">Photographs they brought</SectionLabel>
        <div className="relative mt-14 grid grid-cols-2 items-center gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-0">
          {guestPhotos.map((p, i) => (
            <div
              key={p.caption}
              className={cn(
                "relative",
                i % 2 === 1 ? "md:-ml-6 md:mt-16" : "md:-mr-2",
                i === 2 && "md:-ml-4 md:-mt-10",
              )}
              style={{ zIndex: i + 1 }}
            >
              <Polaroid
                src={p.src}
                alt={p.alt}
                caption={p.caption}
                aspect={p.aspect}
                rotate={[-4, 3, -2, 5][i] ?? 0}
                tape={i % 2 === 0}
              />
            </div>
          ))}
          <HiddenSeal id="guestbook" className="absolute -bottom-10 right-2" />
        </div>
      </section>

      <section className="relative mx-auto mt-28 max-w-7xl px-5 md:mt-36 md:px-10">
        <SectionLabel no="iii.">One more thing</SectionLabel>
        <div className="mt-14">
          <SealedEnvelope />
        </div>
        <p className="mx-auto mt-14 max-w-md text-center text-sm text-muted-foreground">
          The pen is still being sharpened. Signing the guestbook from this page arrives in the
          next chapter.
        </p>
      </section>
    </>
  );
}
