import { createFileRoute } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { PageIntro, SectionLabel } from "@/components/site/chrome";
import { Polaroid } from "@/components/site/polaroid";
import { HiddenSeal } from "@/components/site/seals";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { images, memories } from "@/lib/content";

export const Route = createFileRoute("/memories")({
  head: () => ({
    meta: [
      { title: "The Memories — A Little World for Harsh" },
      {
        name: "description",
        content: "A wall of Polaroid photographs and captions from Harsh's best days, collected for his birthday.",
      },
      { property: "og:title", content: "The Memories — A Little World for Harsh" },
      {
        property: "og:description",
        content: "A wall of Polaroids, with captions that are only slightly unreliable.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Memories,
});

const tilts = [-3, 2, -1.5, 3, -2.5, 1.5, -1, 2.5];

/** Challenge 4: one frame hasn't been developed yet. Optional. */
function UndevelopedFrame() {
  const [developed, setDeveloped] = useState(false);
  return (
    <button
      type="button"
      onClick={() => setDeveloped(true)}
      aria-label={developed ? "The developed photograph" : "Develop the hidden photograph"}
      className="block w-56 text-left sm:w-64"
    >
      <Polaroid
        src={images.cake}
        alt={developed ? "A chocolate birthday cake with lit candles" : "An undeveloped photograph"}
        aspect="aspect-[4/5]"
        rotate={4}
        tape
        hover={!developed}
        imgClassName={developed ? "developed" : "undeveloped"}
        caption={developed ? "there you are. hello, cake." : "undeveloped — tap & wait"}
      />
    </button>
  );
}

function Memories() {
  const [index, setIndex] = useState<number | null>(null);
  const current = index === null ? undefined : memories[index];
  const step = (by: number) =>
    setIndex((i) => (i === null ? i : (i + by + memories.length) % memories.length));

  return (
    <>
      <div className="relative mx-auto grid max-w-7xl items-end lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className="min-w-0">
        <PageIntro
          kicker="Chapter IV"
          title={
            <>
              The <span className="italic text-primary">Memories</span>
            </>
          }
          note="tap any photograph to hold it closer."
        >
          <p>A wall of Polaroids from the good days. The captions are only slightly unreliable.</p>
        </PageIntro>
        </div>
        <div className="mt-12 flex justify-center px-5 lg:mt-0 lg:justify-end lg:px-10">
          <UndevelopedFrame />
        </div>
      </div>

      <section className="relative mx-auto mt-16 max-w-7xl px-5 md:mt-24 md:px-10">
        <SectionLabel no="i.">The wall</SectionLabel>
        <div className="mt-14 columns-2 gap-4 sm:gap-7 md:columns-3 xl:columns-4">
          {memories.map((m, i) => (
            <button
              key={m.caption}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Open photograph: ${m.caption}`}
              className="reveal mb-6 block w-full break-inside-avoid text-left outline-hidden focus-visible:ring-1 focus-visible:ring-ring sm:mb-9"
              style={{ "--d": `${(i % 6) * 80}ms` } as CSSProperties}
            >
              <Polaroid
                src={m.src}
                alt={m.alt}
                caption={m.caption}
                aspect={m.aspect}
                rotate={tilts[i % tilts.length] ?? 0}
                tape={i % 3 === 0}
                eager={i < 2}
              />
            </button>
          ))}
        </div>
        <div className="mt-6 flex items-center justify-center gap-4">
          <p className="font-hand text-2xl text-muted-foreground">
            more frames are still in the darkroom
          </p>
          <HiddenSeal id="memories" />
        </div>
      </section>

      <Dialog open={index !== null} onOpenChange={(o) => (o ? null : setIndex(null))}>
        <DialogContent
          className="max-w-[min(94vw,46rem)] gap-0 border-0 bg-transparent p-0 shadow-none sm:rounded-none"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") step(1);
            if (e.key === "ArrowLeft") step(-1);
          }}
        >
          {current ? (
            <div className="bg-paper p-3 pb-0 text-paper-foreground shadow-(--shadow-lift) sm:p-4 sm:pb-0">
              <img
                src={current.src}
                alt={current.alt}
                className="film-photo max-h-[68vh] w-full bg-background object-contain"
              />
              <div className="flex items-center justify-between gap-3 py-4">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous photograph"
                  className="grid size-10 shrink-0 place-items-center rounded-full border border-ink-soft/40 text-ink-soft transition-colors hover:bg-paper-aged"
                >
                  <ChevronLeft className="size-5" aria-hidden="true" />
                </button>
                <div className="min-w-0 text-center">
                  <DialogTitle className="font-hand text-2xl font-normal leading-tight tracking-normal text-ink-soft sm:text-3xl">
                    {current.caption}
                  </DialogTitle>
                  <DialogDescription className="mt-1 text-[0.6rem] uppercase tracking-[0.35em] text-ink-soft">
                    {current.when} · {(index ?? 0) + 1} of {memories.length}
                  </DialogDescription>
                </div>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next photograph"
                  className="grid size-10 shrink-0 place-items-center rounded-full border border-ink-soft/40 text-ink-soft transition-colors hover:bg-paper-aged"
                >
                  <ChevronRight className="size-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
