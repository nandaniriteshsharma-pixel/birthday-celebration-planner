import { Play } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { filmPlaceholder } from "@/lib/content";
import { embedUrl, mediaUrl } from "@/lib/site";
import { photoFrom, useSite } from "./site-context";

/** The framed birthday film. Shows a "coming soon" note until a video is attached. */
export function VideoFeature({
  videoId,
  eyebrow,
  reelLabel,
}: {
  videoId: string;
  eyebrow: string;
  reelLabel: string;
}) {
  const { videos, media } = useSite();
  const [playing, setPlaying] = useState(false);
  const video = videos.find((v) => v.id === videoId);
  if (!video) return null;

  const file = video.media_id ? media[video.media_id] : undefined;
  const embed = embedUrl(file);
  const src = file?.kind === "video" ? mediaUrl(file) : null;
  const canPlay = Boolean(embed ?? src);
  const poster = photoFrom(media, video.poster_media_id) ?? photoFrom(media, file?.poster_media_id);
  const note = canPlay ? video.description : video.empty_note;

  return (
    <div className="relative mx-auto max-w-5xl">
      <span className="tape" style={{ "--tr": "4deg" } as CSSProperties} aria-hidden="true" />
      <div className="bg-paper p-2 shadow-(--shadow-lift) sm:p-3">
        <div className="relative aspect-video overflow-hidden bg-background">
          {playing && embed ? (
            <iframe
              src={embed}
              title={video.title}
              allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
              allowFullScreen
              className="size-full border-0"
            />
          ) : playing && src ? (
            <video src={src} controls autoPlay playsInline className="size-full object-contain" />
          ) : (
            <>
              <img
                src={poster?.src ?? filmPlaceholder}
                alt={poster?.media.alt_text ?? "A projector beam lighting a dark living room"}
                loading="lazy"
                decoding="async"
                className="film-photo size-full object-cover"
              />
              <div className="absolute inset-0 bg-linear-to-t from-background/90 via-background/20 to-background/40" />
              <div className="absolute inset-0 grid place-items-center">
                <span className="-mt-8 grid size-14 place-items-center rounded-full border border-paper/70 bg-background/40 text-paper backdrop-blur-sm sm:mt-0 sm:size-24">
                  <Play className="ml-1 size-5 sm:size-7" strokeWidth={1.25} aria-hidden="true" />
                </span>
              </div>
              <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-3 sm:p-7">
                <div>
                  <p className="hidden text-[0.62rem] uppercase tracking-[0.4em] text-primary sm:block">
                    {eyebrow}
                  </p>
                  <p className="mt-1 font-display text-2xl italic leading-none sm:text-5xl">
                    {video.title}
                  </p>
                </div>
                <p className="hidden text-[0.62rem] uppercase tracking-[0.3em] text-paper/70 sm:block">
                  {reelLabel}
                </p>
              </div>
              {canPlay ? (
                <button
                  type="button"
                  onClick={() => setPlaying(true)}
                  aria-label={`Play ${video.title}`}
                  className="absolute inset-0 cursor-pointer transition-colors hover:bg-paper/5 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                />
              ) : null}
            </>
          )}
        </div>
        {note ? (
          <p className="px-2 py-3 text-center font-hand text-2xl text-ink-soft">{note}</p>
        ) : null}
      </div>
    </div>
  );
}
