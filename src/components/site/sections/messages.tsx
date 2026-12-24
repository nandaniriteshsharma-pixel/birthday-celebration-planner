import { Mic, Pause, Play } from "lucide-react";
import { useRef, useState, type CSSProperties } from "react";
import { mediaUrl, publicRpc, text } from "@/lib/site";
import { cn } from "@/lib/utils";
import { SectionLabel } from "../chrome";
import { HiddenSeal } from "../seals";
import { useSite } from "../site-context";
import type { SectionProps } from "./types";

export function Letters({ section, no }: SectionProps) {
  const { letters } = useSite();
  const c = section.content;
  return (
    <section className="relative mx-auto mt-16 max-w-7xl px-5 md:mt-24 md:px-10">
      <SectionLabel no={no}>{text(c, "label")}</SectionLabel>
      <div className="mt-14 space-y-16 md:space-y-24">
        {letters.map((l, i) => (
          <article
            key={l.id}
            className={cn(
              "reveal grid gap-6 md:gap-10",
              i % 2 === 1
                ? "md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] md:[&>*:first-child]:order-2"
                : "md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]",
            )}
            style={{ "--d": `${(i % 6) * 120}ms` } as CSSProperties}
          >
            <div className={cn(i % 2 === 1 && "md:text-right")}>
              <p className="font-display text-8xl italic leading-none text-primary/50">
                {String(i + 1).padStart(2, "0")}
              </p>
              <p className="mt-3 text-[0.62rem] uppercase tracking-[0.4em] text-muted-foreground">
                {text(c, "byline")}
              </p>
              <p className="font-hand text-5xl text-primary">{l.author_name}</p>
            </div>
            <div className="border-t border-border pt-6">
              {l.title ? (
                <h2 className="mb-5 font-display text-4xl font-medium leading-none sm:text-5xl">
                  {l.title}
                </h2>
              ) : null}
              <p className="max-w-2xl whitespace-pre-line text-xl leading-relaxed text-foreground/85 first-letter:float-left first-letter:mr-2 first-letter:mt-1 first-letter:font-display first-letter:text-7xl first-letter:leading-[0.8] first-letter:text-primary">
                {l.body}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function Wishes({ section, no }: SectionProps) {
  const { wishes } = useSite();
  return (
    <section className="relative mx-auto mt-24 max-w-7xl px-5 md:mt-32 md:px-10">
      <SectionLabel no={no}>{text(section.content, "label")}</SectionLabel>
      <div className="relative mt-12 flex flex-wrap justify-center gap-x-6 gap-y-8">
        {wishes.map((w, i) => (
          <div
            key={w.id}
            className={cn(
              "paper-note relative w-full max-w-[17rem] self-start px-6 pb-5 pt-8 sm:w-auto",
              i % 2 === 1 && "sm:mt-6",
            )}
            style={{ "--r": `${[-3, 2, -1.5, 3.5, -2][i % 5] ?? 0}deg` } as CSSProperties}
          >
            <span
              className="tape"
              style={{ "--tr": `${i % 2 === 0 ? -5 : 4}deg` } as CSSProperties}
              aria-hidden="true"
            />
            <p className="font-hand text-3xl leading-tight [overflow-wrap:anywhere]">{w.body}</p>
            <p className="mt-3 text-[0.62rem] uppercase tracking-[0.3em] text-ink-soft">
              — {w.author_name}
            </p>
          </div>
        ))}
        <HiddenSeal id="messages" className="absolute -bottom-12 left-3" />
      </div>
    </section>
  );
}

const bars = [
  30, 55, 80, 45, 65, 95, 50, 35, 70, 88, 42, 60, 78, 33, 52, 90, 66, 40, 58, 82, 36, 62, 74, 48,
  30, 56, 84, 44,
];

let nowPlaying: HTMLAudioElement | null = null;

function VoiceNote({
  note,
  index,
  c,
}: {
  note: {
    media_id: string | null;
    author_name: string;
    title: string;
    description: string;
    length_label: string;
  };
  index: number;
  c: SectionProps["section"]["content"];
}) {
  const { media } = useSite();
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [failed, setFailed] = useState(false);
  const src = note.media_id ? mediaUrl(media[note.media_id]) : null;

  const toggle = () => {
    const el = audio.current;
    if (!el) return;
    if (!el.paused) {
      el.pause();
      return;
    }
    if (nowPlaying && nowPlaying !== el) nowPlaying.pause();
    nowPlaying = el;
    setFailed(false);
    el.play().catch(() => setFailed(true));
  };
  const seek = (fraction: number) => {
    const el = audio.current;
    if (!el || !Number.isFinite(el.duration)) return;
    el.currentTime = fraction * el.duration;
    setProgress(fraction);
  };

  return (
    <article className="flex flex-col border border-border bg-card p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[0.62rem] uppercase tracking-[0.35em] text-primary">
            {text(c, "side_prefix")} {String.fromCharCode(65 + (index % 26))}
            {note.length_label ? ` · ${note.length_label}` : ""}
          </p>
          <p className="mt-2 font-display text-3xl italic leading-none">{note.title}</p>
        </div>
        {src ? (
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? `Pause ${note.title}` : `Play ${note.title}`}
            className="grid size-12 shrink-0 place-items-center rounded-full border border-primary bg-primary text-primary-foreground transition-transform hover:scale-105"
          >
            {playing ? (
              <Pause className="size-5" strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Play className="ml-0.5 size-5" strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>
        ) : (
          <span className="grid size-12 shrink-0 place-items-center rounded-full border border-primary text-primary">
            <Mic className="size-5" strokeWidth={1.25} aria-hidden="true" />
          </span>
        )}
      </div>
      {note.description ? <p className="mt-3 text-muted-foreground">{note.description}</p> : null}
      <div
        className={cn("mt-7 flex h-14 items-center gap-[3px]", src && "cursor-pointer")}
        aria-hidden="true"
        onClick={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          seek(Math.min(1, Math.max(0, (e.clientX - box.left) / box.width)));
        }}
      >
        {bars.map((b, j) => (
          <span
            key={j}
            className={cn(
              "flex-1 rounded-full transition-colors",
              j / bars.length < progress ? "bg-primary" : "bg-primary/40",
            )}
            style={{ height: `${bars[(j + index * 7) % bars.length] ?? b}%` }}
          />
        ))}
      </div>
      <div className="mt-auto flex flex-wrap items-end justify-between gap-x-3 gap-y-1 pt-5">
        <p className="font-hand text-3xl leading-none text-primary">
          {text(c, "from_prefix")} {note.author_name}
        </p>
        {!src || failed ? (
          <p className="text-[0.6rem] uppercase tracking-[0.22em] text-muted-foreground">
            {failed ? "Can't play on this device" : text(c, "empty_label")}
          </p>
        ) : null}
      </div>
      {src ? (
        <audio
          ref={audio}
          src={src}
          preload="metadata"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => {
            setPlaying(false);
            setProgress(0);
          }}
          onTimeUpdate={(e) => {
            const el = e.currentTarget;
            if (Number.isFinite(el.duration) && el.duration > 0)
              setProgress(el.currentTime / el.duration);
          }}
        />
      ) : null}
    </article>
  );
}

export function VoiceNotes({ section, no }: SectionProps) {
  const { audio_messages } = useSite();
  return (
    <section className="relative mx-auto mt-28 max-w-7xl px-5 md:mt-36 md:px-10">
      <SectionLabel no={no}>{text(section.content, "label")}</SectionLabel>
      <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {audio_messages.map((v, i) => (
          <VoiceNote key={v.id} note={v} index={i} c={section.content} />
        ))}
      </div>
    </section>
  );
}

/** Challenge 3: guess who wrote the line. The answer is checked by the database. */
export function Quiz(_: SectionProps) {
  const c = useSite().challenges["quiz"];
  const [pick, setPick] = useState<string | null>(null);
  const [result, setResult] = useState<{ correct: boolean; reply: string } | null>(null);
  if (!c) return null;
  const options = Array.isArray(c["options"]) ? [...new Set(c["options"] as string[])] : [];

  const guess = async (answer: string) => {
    setPick(answer);
    setResult(null);
    try {
      setResult(await publicRpc("check_quiz_answer", { _answer: answer }));
    } catch {
      setPick(null);
      setResult({ correct: false, reply: "that one got lost in the post. try again?" });
    }
  };

  return (
    <section className="relative mx-auto mt-24 max-w-7xl px-5 md:mt-32 md:px-10">
      <div className="mx-auto max-w-2xl border border-border bg-card px-6 py-10 text-center sm:px-12">
        <p className="text-[0.62rem] uppercase tracking-[0.4em] text-primary">{text(c, "label")}</p>
        <p className="mt-5 text-balance font-display text-3xl italic leading-snug sm:text-4xl">
          {text(c, "quote")}
        </p>
        <p className="mt-6 font-hand text-2xl text-muted-foreground">{text(c, "prompt")}</p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          {options.map((o) => (
            <button
              key={o}
              type="button"
              aria-pressed={pick === o}
              onClick={() => void guess(o)}
              className={cn(
                "border px-6 py-2.5 font-display text-xl italic transition-colors",
                pick === o && result
                  ? result.correct
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-secondary text-muted-foreground line-through"
                  : pick === o
                    ? "border-primary text-primary"
                    : "border-border hover:border-primary hover:text-primary",
              )}
            >
              {o}
            </button>
          ))}
        </div>
        <p className="mt-6 min-h-9 font-hand text-3xl text-primary" aria-live="polite">
          {result?.reply ?? ""}
        </p>
      </div>
    </section>
  );
}
