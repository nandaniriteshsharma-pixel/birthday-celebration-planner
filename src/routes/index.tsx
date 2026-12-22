import { createFileRoute, Link } from "@tanstack/react-router";
import type { CSSProperties } from "react";
import { BirthdayCake } from "@/components/site/birthday-cake";
import { SectionLabel } from "@/components/site/chrome";
import { Polaroid } from "@/components/site/polaroid";
import { HiddenSeal } from "@/components/site/seals";
import { VideoFeature } from "@/components/site/video-feature";
import { images } from "@/lib/content";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "A Little World for Harsh — Happy Birthday" },
      {
        name: "description",
        content:
          "Happy birthday, Harsh. A scrapbook of photographs, a cake to blow out and a film, made by the people who love you.",
      },
      { property: "og:title", content: "A Little World for Harsh — Happy Birthday" },
      {
        property: "og:description",
        content: "A birthday scrapbook of photographs, wishes and a film, made for Harsh.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const collage = [
  { src: images.rooftop, alt: "Friends on a rooftop at dusk", caption: "the terrace", aspect: "aspect-[4/5]", rotate: -5, pos: "left-[0%] top-[4%] w-[44%] sm:w-[40%] z-[2]", tape: true },
  { src: images.road, alt: "A hand out of a car window at golden hour", caption: "the long drive", aspect: "aspect-[3/2]", rotate: 4, pos: "right-[0%] top-[0%] w-[54%] z-[1]", tape: false },
  { src: images.chai, alt: "Two glasses of chai", caption: "6 a.m. chai", aspect: "aspect-square", rotate: 7, pos: "left-[36%] top-[33%] w-[34%] sm:w-[30%] z-[4]", tape: true },
  { src: images.table, alt: "Friends laughing at a dinner table", caption: "dinner no. 400", aspect: "aspect-[3/2]", rotate: -3, pos: "left-[2%] bottom-[0%] w-[52%] z-[3]", tape: false },
  { src: images.beach, alt: "A man walking on a beach at sunset", caption: "five more minutes", aspect: "aspect-[4/5]", rotate: 5, pos: "right-[2%] bottom-[2%] w-[38%] z-[5]", tape: false },
] as const;

const chapters = [
  { to: "/guestbook", no: "II", title: "The Guestbook", line: "Notes in the margins and photographs people brought along." },
  { to: "/messages", no: "III", title: "Messages & Wishes", line: "Letters, voice notes and things nobody says out loud." },
  { to: "/memories", no: "IV", title: "The Memories", line: "A wall of Polaroids, captions slightly unreliable." },
] as const;

function Home() {
  return (
    <>
      {/* Greeting + collage */}
      <section className="relative mx-auto max-w-7xl px-5 pt-10 md:px-10 md:pt-16">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[32rem] bg-(image:--glow-bronze)" />
        <div className="relative grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-10">
          <div>
            <p className="reveal flex items-center gap-4 text-[0.66rem] uppercase tracking-[0.45em] text-primary">
              <span className="h-px w-10 bg-primary" />
              Vol. I · Printed for one reader
            </p>
            <h1
              className="reveal mt-6 font-display text-[4.2rem] font-medium leading-[0.86] sm:text-8xl xl:text-[8.5rem]"
              style={{ "--d": "120ms" } as CSSProperties}
            >
              Happy
              <br />
              <span className="italic text-primary">Birthday,</span>
              <br />
              Harsh.
            </h1>
            <p
              className="reveal mt-6 font-hand text-3xl text-primary sm:text-4xl"
              style={{ "--d": "280ms", "--r": "-2deg" } as CSSProperties}
            >
              you ridiculous, wonderful human ↓
            </p>
            <p
              className="reveal mt-6 max-w-md text-lg text-muted-foreground"
              style={{ "--d": "380ms" } as CSSProperties}
            >
              We built you a little world. It has the photographs you pretend to hate, the things we
              never say properly, and one cake that cannot be dropped. Wander slowly.
            </p>
            <div
              className="reveal mt-9 flex flex-wrap items-center gap-x-8 gap-y-4"
              style={{ "--d": "460ms" } as CSSProperties}
            >
              <Link
                to="/memories"
                className="bg-primary px-7 py-3.5 text-[0.7rem] uppercase tracking-[0.32em] text-primary-foreground transition-colors hover:bg-paper"
              >
                Open the memories
              </Link>
              <a
                href="#cake"
                className="border-b border-primary pb-1 font-display text-xl italic text-foreground transition-colors hover:text-primary"
              >
                or go straight to the cake
              </a>
            </div>
          </div>

          <div className="relative mx-auto aspect-[10/11] w-full max-w-2xl sm:aspect-[10/9]">
            {collage.map((p, i) => (
              <div
                key={p.caption}
                className={`reveal absolute ${p.pos}`}
                style={{ "--d": `${200 + i * 130}ms` } as CSSProperties}
              >
                <Polaroid
                  src={p.src}
                  alt={p.alt}
                  caption={p.caption}
                  aspect={p.aspect}
                  rotate={p.rotate}
                  tape={p.tape}
                  eager={i < 3}
                />
              </div>
            ))}
            <p
              className="absolute left-[30%] top-[-7%] z-10 font-hand text-2xl text-primary sm:text-3xl"
              style={{ transform: "rotate(-8deg)" }}
            >
              look at us!!
            </p>
            <div
              className="paper-note absolute right-[6%] top-[42%] z-[6] hidden px-4 py-2 text-center sm:block"
              style={{ "--r": "9deg" } as CSSProperties}
            >
              <p className="text-[0.55rem] uppercase tracking-[0.35em]">Admit one</p>
              <p className="font-display text-2xl italic leading-none">Harsh&apos;s Day</p>
            </div>
            <HiddenSeal id="home" className="absolute bottom-[38%] right-[44%] z-[7]" />
          </div>
        </div>
      </section>

      {/* Cake */}
      <section id="cake" className="relative mx-auto mt-24 max-w-7xl scroll-mt-10 px-5 md:mt-36 md:px-10">
        <SectionLabel no="i.">The cake</SectionLabel>
        <div className="mt-12 grid items-center gap-12 lg:grid-cols-2">
          <div className="order-2 lg:order-1">
            <BirthdayCake />
          </div>
          <div className="order-1 lg:order-2">
            <h2 className="font-display text-5xl font-medium leading-[0.95] sm:text-7xl">
              Chocolate, obviously.
              <span className="block italic text-primary">Five candles, loosely.</span>
            </h2>
            <p className="mt-6 max-w-md text-lg text-muted-foreground">
              We stopped counting properly a while ago. There are five candles because that is how
              many fit, and because you would have complained about any other number.
            </p>
            <p className="mt-6 font-hand text-3xl text-primary" style={{ transform: "rotate(-1.5deg)" }}>
              close your eyes. think of the thing. don&apos;t tell us.
            </p>
          </div>
        </div>
      </section>

      {/* Featured video */}
      <section className="relative mx-auto mt-24 max-w-7xl px-5 md:mt-36 md:px-10">
        <SectionLabel no="ii.">The birthday film</SectionLabel>
        <div className="mx-auto mt-12 max-w-3xl text-center">
          <h2 className="font-display text-5xl font-medium leading-[0.95] sm:text-7xl">
            A short film about <span className="italic text-primary">a tall order.</span>
          </h2>
          <p className="mt-5 text-lg text-muted-foreground">
            Everyone was asked for ten seconds. Nobody managed ten seconds.
          </p>
        </div>
        <div className="mt-12">
          <VideoFeature
            title="Harsh, according to everyone"
            note="the reel is still being cut — it will play right here"
          />
        </div>
      </section>

      {/* Chapters */}
      <section className="relative mx-auto mt-24 max-w-7xl px-5 md:mt-36 md:px-10">
        <SectionLabel no="iii.">Keep wandering</SectionLabel>
        <div className="mt-12 grid gap-px bg-border md:grid-cols-3">
          {chapters.map((c) => (
            <Link
              key={c.to}
              to={c.to}
              className="group flex flex-col bg-background p-8 transition-colors hover:bg-card md:p-10"
            >
              <span className="font-display text-6xl italic text-primary/60 transition-colors group-hover:text-primary">
                {c.no}
              </span>
              <span className="mt-8 font-display text-4xl leading-none">{c.title}</span>
              <span className="mt-4 text-muted-foreground">{c.line}</span>
              <span className="mt-8 text-[0.66rem] uppercase tracking-[0.35em] text-primary">
                Turn the page →
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
