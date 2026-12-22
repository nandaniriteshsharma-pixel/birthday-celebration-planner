import type { CSSProperties } from "react";
import { Play } from "lucide-react";
import { images } from "@/lib/content";

/** Placeholder frame for the birthday film. No video is attached yet. */
export function VideoFeature({ title, note }: { title: string; note: string }) {
  return (
    <div className="relative mx-auto max-w-5xl">
      <span className="tape" style={{ "--tr": "4deg" } as CSSProperties} aria-hidden="true" />
      <div className="bg-paper p-2 shadow-(--shadow-lift) sm:p-3">
        <div className="relative aspect-video overflow-hidden bg-background">
          <img
            src={images.film}
            alt="A projector beam lighting a dark living room"
            loading="lazy"
            decoding="async"
            className="film-photo size-full object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-t from-background/90 via-background/20 to-background/40" />
          <div className="absolute inset-0 grid place-items-center">
            <div className="-mt-8 grid size-14 place-items-center rounded-full border border-paper/70 bg-background/40 text-paper backdrop-blur-sm sm:mt-0 sm:size-24">
              <Play className="ml-1 size-5 sm:size-7" strokeWidth={1.25} aria-hidden="true" />
            </div>
          </div>
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-3 sm:p-7">
            <div>
              <p className="hidden text-[0.62rem] uppercase tracking-[0.4em] text-primary sm:block">
                The feature presentation
              </p>
              <p className="mt-1 font-display text-2xl italic leading-none sm:text-5xl">{title}</p>
            </div>
            <p className="hidden text-[0.62rem] uppercase tracking-[0.3em] text-paper/70 sm:block">Reel 01</p>
          </div>
        </div>
        <p className="px-2 py-3 text-center font-hand text-2xl text-ink-soft">{note}</p>
      </div>
    </div>
  );
}
