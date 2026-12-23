import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState, type CSSProperties } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { text } from "@/lib/site";
import { SectionLabel } from "../chrome";
import { Polaroid } from "../polaroid";
import { HiddenSeal } from "../seals";
import { photoFrom, useSite } from "../site-context";
import type { SectionProps } from "./types";

const tilts = [-3, 2, -1.5, 3, -2.5, 1.5, -1, 2.5];

export function MemoryWall({ section, no }: SectionProps) {
  const { memories, media } = useSite();
  const c = section.content;
  const wall = useMemo(
    () =>
      memories.flatMap((m) => {
        const photo = photoFrom(media, m.media_id);
        return photo ? [{ ...m, src: photo.src, alt: photo.media.alt_text || m.caption }] : [];
      }),
    [memories, media],
  );
  const [index, setIndex] = useState<number | null>(null);
  const current = index === null ? undefined : wall[index];
  const step = (by: number) =>
    setIndex((i) => (i === null ? i : (i + by + wall.length) % wall.length));

  return (
    <>
      <section className="relative mx-auto mt-16 max-w-7xl px-5 md:mt-24 md:px-10">
        <SectionLabel no={no}>{text(c, "label")}</SectionLabel>
        <div className="mt-14 columns-2 gap-4 sm:gap-7 md:columns-3 xl:columns-4">
          {wall.map((m, i) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Open photograph: ${m.caption || m.alt}`}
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
          <p className="font-hand text-2xl text-muted-foreground">{text(c, "footnote")}</p>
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
                  aria-label={text(c, "previous_label", "Previous photograph")}
                  className="grid size-10 shrink-0 place-items-center rounded-full border border-ink-soft/40 text-ink-soft transition-colors hover:bg-paper-aged"
                >
                  <ChevronLeft className="size-5" aria-hidden="true" />
                </button>
                <div className="min-w-0 text-center">
                  <DialogTitle className="font-hand text-2xl font-normal leading-tight tracking-normal text-ink-soft sm:text-3xl">
                    {current.caption || current.alt}
                  </DialogTitle>
                  <DialogDescription className="mt-1 text-[0.6rem] uppercase tracking-[0.35em] text-ink-soft">
                    {current.when_label ? `${current.when_label} · ` : ""}
                    {(index ?? 0) + 1} of {wall.length}
                  </DialogDescription>
                </div>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label={text(c, "next_label", "Next photograph")}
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
