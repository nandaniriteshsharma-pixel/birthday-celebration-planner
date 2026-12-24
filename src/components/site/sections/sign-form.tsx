import { ImagePlus, X } from "lucide-react";
import { useEffect, useState, type CSSProperties, type FormEvent } from "react";
import { prepareImage } from "@/lib/image";
import { text } from "@/lib/site";
import { SITE_DB_KEY, SITE_DB_URL } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import { SectionLabel } from "../chrome";
import { useSite } from "../site-context";
import type { SectionProps } from "./types";

type Kind = "guestbook" | "wish";
const limits: Record<Kind, number> = { guestbook: 1000, wish: 140 };

async function send(path: string, body: BodyInit, type: string) {
  const res = await fetch(`${SITE_DB_URL}${path}`, {
    method: "POST",
    headers: { apikey: SITE_DB_KEY, "Content-Type": type },
    body,
  });
  if (res.ok) return;
  const reply = (await res.json().catch(() => null)) as { code?: string; message?: string } | null;
  console.error("[guestbook] send failed", res.status, reply);
  // P0001 is a message written for visitors by the database's own spam limit.
  throw new Error(
    reply?.code === "P0001" && reply.message
      ? reply.message
      : "That didn't go through. Check your connection and try again.",
  );
}

const field =
  "w-full border-0 border-b border-ink-soft/40 bg-transparent px-0 py-2 font-hand text-2xl text-paper-foreground outline-hidden placeholder:text-ink-soft/60 focus:border-bronze-deep";
const label = "text-[0.62rem] uppercase tracking-[0.3em] text-ink-soft";

/** Visitors leave a note or a wish here. It waits in the dashboard inbox until approved. */
export function SignForm({ section, no }: SectionProps) {
  const c = section.content;
  const { settings } = useSite();
  const [kind, setKind] = useState<Kind>("guestbook");
  const [name, setName] = useState("");
  const [relation, setRelation] = useState("");
  const [message, setMessage] = useState("");
  const [photo, setPhoto] = useState<{ blob: Blob; preview: string } | null>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => () => void (photo && URL.revokeObjectURL(photo.preview)), [photo]);

  const pickPhoto = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    try {
      const { blob } = await prepareImage(file, 1600);
      setPhoto({ blob, preview: URL.createObjectURL(blob) });
    } catch (e) {
      setError(e instanceof Error ? e.message : "This photo couldn't be opened.");
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;
    if (!name.trim() || !message.trim()) {
      setError("Add your name and a message first.");
      return;
    }
    setStatus("sending");
    setError(null);
    try {
      let photoPath: string | null = null;
      if (photo && kind === "guestbook") {
        photoPath = `incoming/${crypto.randomUUID()}.jpg`;
        await send(
          `/storage/v1/object/submissions/${photoPath}`,
          photo.blob,
          photo.blob.type || "image/jpeg",
        );
      }
      await send(
        "/rest/v1/submissions",
        JSON.stringify({
          kind,
          author_name: name.trim(),
          relation: kind === "guestbook" ? relation.trim() : "",
          message: message.trim(),
          photo_path: photoPath,
        }),
        "application/json",
      );
      setStatus("sent");
      setMessage("");
      setPhoto(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "That didn't go through. Try again.");
      setStatus("idle");
    }
  };

  const open = settings["contributions_open"] !== false;
  return (
    <section
      id="sign"
      className="relative mx-auto mt-28 max-w-7xl scroll-mt-10 px-5 md:mt-36 md:px-10"
    >
      <SectionLabel no={no}>{text(c, "label")}</SectionLabel>
      {!open ? (
        <p className="mx-auto mt-14 max-w-md text-center font-hand text-3xl text-primary">
          {text(c, "closed_note")}
        </p>
      ) : (
        <div className="mt-14 grid items-start gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          <div>
            <h2 className="font-display text-5xl font-medium leading-[0.95] sm:text-7xl">
              {text(c, "heading")}{" "}
              <span className="italic text-primary">{text(c, "heading_accent")}</span>
            </h2>
            <p className="mt-6 max-w-md whitespace-pre-line text-lg text-muted-foreground">
              {text(c, "body")}
            </p>
          </div>
          <div
            className="paper-note relative px-6 pb-8 pt-10 sm:px-10"
            style={{ "--r": "0.6deg" } as CSSProperties}
          >
            <span className="tape" aria-hidden="true" />
            {status === "sent" ? (
              <div className="py-12 text-center" role="status">
                <p className="font-hand text-4xl leading-tight text-bronze-deep">
                  {text(c, "thank_you")}
                </p>
                <button
                  type="button"
                  onClick={() => setStatus("idle")}
                  className="mt-8 border-b border-bronze-deep pb-0.5 text-[0.68rem] uppercase tracking-[0.3em] text-ink-soft hover:text-paper-foreground"
                >
                  {text(c, "again_label", "Write another")}
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-6">
                <div role="group" aria-label="What would you like to leave?" className="flex gap-6">
                  {(["guestbook", "wish"] as const).map((k) => (
                    <button
                      key={k}
                      type="button"
                      aria-pressed={kind === k}
                      onClick={() => setKind(k)}
                      className={cn(
                        "border-b-2 pb-1 font-display text-2xl italic transition-colors",
                        kind === k
                          ? "border-bronze-deep text-paper-foreground"
                          : "border-transparent text-ink-soft/70 hover:text-ink-soft",
                      )}
                    >
                      {k === "guestbook"
                        ? text(c, "note_tab", "A note")
                        : text(c, "wish_tab", "A short wish")}
                    </button>
                  ))}
                </div>
                <div className="grid gap-6 sm:grid-cols-2">
                  <label className="block">
                    <span className={label}>{text(c, "name_label", "Your name")}</span>
                    <input
                      className={field}
                      value={name}
                      maxLength={80}
                      autoComplete="name"
                      onChange={(e) => setName(e.target.value)}
                    />
                  </label>
                  {kind === "guestbook" ? (
                    <label className="block">
                      <span className={label}>
                        {text(c, "relation_label", "How you know them")}
                      </span>
                      <input
                        className={field}
                        value={relation}
                        maxLength={80}
                        placeholder={text(c, "relation_hint")}
                        onChange={(e) => setRelation(e.target.value)}
                      />
                    </label>
                  ) : null}
                </div>
                <label className="block">
                  <span className="flex justify-between gap-4">
                    <span className={label}>
                      {kind === "wish"
                        ? text(c, "wish_label", "Your wish")
                        : text(c, "note_label", "Your note")}
                    </span>
                    <span
                      className={cn(
                        "text-xs tabular-nums text-ink-soft",
                        message.length > limits[kind] && "font-semibold text-destructive",
                      )}
                    >
                      {message.length}/{limits[kind]}
                    </span>
                  </span>
                  <textarea
                    className={cn(field, "resize-y leading-snug")}
                    rows={kind === "wish" ? 2 : 4}
                    value={message}
                    maxLength={1000}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </label>
                {kind === "guestbook" ? (
                  photo ? (
                    <div className="flex items-center gap-4">
                      <img
                        src={photo.preview}
                        alt="The photograph you chose"
                        className="size-20 object-cover shadow-(--shadow-photo)"
                      />
                      <button
                        type="button"
                        onClick={() => setPhoto(null)}
                        className="inline-flex items-center gap-1.5 text-sm text-ink-soft underline-offset-4 hover:underline"
                      >
                        <X className="size-4" aria-hidden="true" /> Remove photograph
                      </button>
                    </div>
                  ) : (
                    <label className="flex w-fit cursor-pointer items-center gap-2.5 text-base text-ink-soft underline-offset-4 focus-within:underline hover:underline">
                      <ImagePlus className="size-5" strokeWidth={1.5} aria-hidden="true" />
                      {text(c, "photo_label", "Add a photograph")}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        onChange={(e) => {
                          void pickPhoto(e.target.files?.[0]);
                          e.target.value = "";
                        }}
                      />
                    </label>
                  )
                ) : null}
                {error ? (
                  <p role="alert" className="text-base text-[oklch(0.42_0.15_28)]">
                    {error}
                  </p>
                ) : null}
                <button
                  type="submit"
                  disabled={status === "sending" || message.length > limits[kind]}
                  className="block bg-bronze-deep px-7 py-3.5 text-[0.7rem] uppercase tracking-[0.3em] text-paper transition-colors hover:bg-paper-foreground disabled:opacity-60"
                >
                  {status === "sending" ? "Sending…" : text(c, "button_label", "Send")}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
