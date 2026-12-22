import { createFileRoute } from "@tanstack/react-router";
import { Mic } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { PageIntro, SectionLabel } from "@/components/site/chrome";
import { HiddenSeal } from "@/components/site/seals";
import { VideoFeature } from "@/components/site/video-feature";
import { letters, voiceNotes, wishes } from "@/lib/content";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/messages")({
  head: () => ({
    meta: [
      { title: "Messages & Wishes — A Little World for Harsh" },
      {
        name: "description",
        content: "Letters, voice notes, birthday wishes and a film recorded for Harsh by the people closest to him.",
      },
      { property: "og:title", content: "Messages & Wishes — A Little World for Harsh" },
      {
        property: "og:description",
        content: "Letters, voice notes and wishes for Harsh's birthday.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Messages,
});

const bars = [30, 55, 80, 45, 65, 95, 50, 35, 70, 88, 42, 60, 78, 33, 52, 90, 66, 40, 58, 82, 36, 62, 74, 48, 30, 56, 84, 44];

/** Challenge 3: guess who wrote the line. Optional. */
function WhoSaidIt() {
  const options = ["Ma", "Kabir", "Aanya"] as const;
  const answer = "Kabir";
  const [pick, setPick] = useState<string | null>(null);
  return (
    <div className="mx-auto max-w-2xl border border-border bg-card px-6 py-10 text-center sm:px-12">
      <p className="text-[0.62rem] uppercase tracking-[0.4em] text-primary">A small quiz · no prizes</p>
      <p className="mt-5 font-display text-3xl italic leading-snug sm:text-4xl">
        “He has borrowed my charger for three years. I consider it a long-term loan to a friend.”
      </p>
      <p className="mt-6 font-hand text-2xl text-muted-foreground">who wrote this?</p>
      <div className="mt-4 flex flex-wrap justify-center gap-3">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            aria-pressed={pick === o}
            onClick={() => setPick(o)}
            className={cn(
              "border px-6 py-2.5 font-display text-xl italic transition-colors",
              pick === o
                ? o === answer
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-secondary text-muted-foreground line-through"
                : "border-border hover:border-primary hover:text-primary",
            )}
          >
            {o}
          </button>
        ))}
      </div>
      <p className="mt-6 min-h-9 font-hand text-3xl text-primary" aria-live="polite">
        {pick === null
          ? ""
          : pick === answer
            ? "correct. he would also like the charger back."
            : "no — try again, you know exactly who."}
      </p>
    </div>
  );
}

function Messages() {
  return (
    <>
      <PageIntro
        kicker="Chapter III"
        title={
          <>
            Messages <span className="italic text-primary">&amp; Wishes</span>
          </>
        }
        note="read slowly. some of these took courage."
      >
        <p>Letters written properly, voices recorded badly, and one film that says the rest.</p>
      </PageIntro>

      {/* Letters */}
      <section className="relative mx-auto mt-16 max-w-7xl px-5 md:mt-24 md:px-10">
        <SectionLabel no="i.">Letters</SectionLabel>
        <div className="mt-14 space-y-16 md:space-y-24">
          {letters.map((l, i) => (
            <article
              key={l.from}
              className={cn(
                "reveal grid gap-6 md:grid-cols-12 md:gap-10",
                i % 2 === 1 && "md:[&>*:first-child]:order-2",
              )}
              style={{ "--d": `${i * 120}ms` } as CSSProperties}
            >
              <div className={cn("md:col-span-4", i % 2 === 1 && "md:text-right")}>
                <p className="font-display text-8xl italic leading-none text-primary/50">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <p className="mt-3 text-[0.62rem] uppercase tracking-[0.4em] text-muted-foreground">
                  A letter from
                </p>
                <p className="font-hand text-5xl text-primary">{l.from}</p>
              </div>
              <div className="border-t border-border pt-6 md:col-span-8">
                <h2 className="font-display text-4xl font-medium leading-none sm:text-5xl">
                  {l.title}
                </h2>
                <p className="mt-5 max-w-2xl text-xl leading-relaxed text-foreground/85 first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-7xl first-letter:leading-[0.8] first-letter:text-primary">
                  {l.body}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Wishes */}
      <section className="relative mx-auto mt-24 max-w-7xl px-5 md:mt-32 md:px-10">
        <SectionLabel no="ii.">Short wishes</SectionLabel>
        <div className="relative mt-12 flex flex-wrap justify-center gap-x-6 gap-y-8">
          {wishes.map((w, i) => (
            <div
              key={w.from}
              className="paper-note relative w-full max-w-[17rem] px-6 pb-5 pt-8 sm:w-auto"
              style={{ "--r": `${[-3, 2, -1.5, 3.5, -2][i] ?? 0}deg`, marginTop: i % 2 === 1 ? 24 : 0 } as CSSProperties}
            >
              <span className="tape" style={{ "--tr": `${i % 2 === 0 ? -5 : 4}deg` } as CSSProperties} aria-hidden="true" />
              <p className="font-hand text-3xl leading-tight">{w.text}</p>
              <p className="mt-3 text-[0.6rem] uppercase tracking-[0.35em] text-ink-soft">
                — {w.from}
              </p>
            </div>
          ))}
          <HiddenSeal id="messages" className="absolute -bottom-12 left-3" />
        </div>
      </section>

      {/* Voice notes */}
      <section className="relative mx-auto mt-28 max-w-7xl px-5 md:mt-36 md:px-10">
        <SectionLabel no="iii.">Voice notes</SectionLabel>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {voiceNotes.map((v, i) => (
            <article key={v.from} className="flex flex-col border border-border bg-card p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[0.6rem] uppercase tracking-[0.4em] text-primary">
                    Side {String.fromCharCode(65 + i)} · {v.length}
                  </p>
                  <p className="mt-2 font-display text-3xl italic leading-none">{v.title}</p>
                </div>
                <span className="grid size-12 shrink-0 place-items-center rounded-full border border-primary text-primary">
                  <Mic className="size-5" strokeWidth={1.25} aria-hidden="true" />
                </span>
              </div>
              <div className="mt-7 flex h-14 items-center gap-[3px]" aria-hidden="true">
                {bars.map((b, j) => (
                  <span
                    key={j}
                    className="flex-1 rounded-full bg-primary/45"
                    style={{ height: `${bars[(j + i * 7) % bars.length] ?? b}%` }}
                  />
                ))}
              </div>
              <div className="mt-auto flex items-end justify-between gap-3 pt-5">
                <p className="font-hand text-3xl text-primary">from {v.from}</p>
                <p className="text-[0.58rem] uppercase tracking-[0.3em] text-muted-foreground">
                  Recording to be added
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Quiz */}
      <section className="relative mx-auto mt-24 max-w-7xl px-5 md:mt-32 md:px-10">
        <WhoSaidIt />
      </section>

      {/* Film */}
      <section className="relative mx-auto mt-24 max-w-7xl px-5 md:mt-32 md:px-10">
        <SectionLabel no="iv.">The birthday film</SectionLabel>
        <div className="mx-auto mt-12 max-w-3xl text-center">
          <h2 className="font-display text-5xl font-medium leading-[0.95] sm:text-7xl">
            And then everyone <span className="italic text-primary">said it on camera.</span>
          </h2>
        </div>
        <div className="mt-12">
          <VideoFeature
            title="Messages, moving"
            note="the reel is still being cut — it will play right here"
          />
        </div>
      </section>
    </>
  );
}
