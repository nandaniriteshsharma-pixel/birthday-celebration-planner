import { Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { mediaUrl, type Content } from "@/lib/site";
import { cn } from "@/lib/utils";
import {
  db,
  useChange,
  useMedia,
  useRows,
  type ChallengeRow,
  type MediaAsset,
  type PageRow,
  type Row,
  type SectionRow,
} from "./data";
import { Fields, problemWith, type Field } from "./fields";
import { Thumb, UploadButton, VideoLinkForm } from "./media-picker";
import { Confirm, Empty, LoadError, Loading, PageTitle } from "./ui";
import { deleteAssets, lengthLabel } from "./uploads";

/** Where each library item is used, by id. */
function useUsage(): Map<string, string[]> {
  const memories = useRows("memories").data;
  const photos = useRows("guestbook_photos").data;
  const audio = useRows("audio_messages").data;
  const videos = useRows("videos").data;
  const sections = useRows<SectionRow>("page_sections").data;
  const challenges = useRows<ChallengeRow>("challenges", "id").data;
  const pages = useRows<PageRow>("pages").data;
  const media = useMedia().data;
  return useMemo(() => {
    const map = new Map<string, string[]>();
    const add = (id: unknown, place: string) => {
      if (typeof id !== "string") return;
      const list = map.get(id) ?? [];
      if (!list.includes(place)) map.set(id, [...list, place]);
    };
    const each = (rows: Row[] | undefined, place: string) =>
      rows?.forEach((r) => {
        add(r["media_id"], place);
        add(r["poster_media_id"], place);
      });
    const dig = (value: unknown, place: string) => {
      if (Array.isArray(value)) value.forEach((v) => dig(v, place));
      else if (value && typeof value === "object") {
        add((value as Content)["media_id"], place);
        Object.values(value).forEach((v) => dig(v, place));
      }
    };
    each(memories, "Memories");
    each(photos, "Guestbook photos");
    each(audio, "Voice notes");
    each(videos, "Films");
    sections?.forEach((s) => dig(s.content, s.admin_label));
    challenges?.forEach((c) => dig(c.content, c.admin_label));
    pages?.forEach((p) => add(p.share_media_id, "Link preview"));
    media?.forEach((m) => add(m.poster_media_id, `Cover of ${m.display_name}`));
    return map;
  }, [memories, photos, audio, videos, sections, challenges, pages, media]);
}

const fields: Field[] = [
  { name: "display_name", label: "Name in your library", required: true },
  {
    name: "alt_text",
    label: "What's in it",
    help: "Read aloud to people who can't see it. One short sentence is enough.",
  },
];

function Details({
  asset,
  places,
  onClose,
}: {
  asset: MediaAsset;
  places: string[];
  onClose: () => void;
}) {
  const [value, setValue] = useState<Content>({
    display_name: asset.display_name,
    alt_text: asset.alt_text,
  });
  const [confirming, setConfirming] = useState(false);
  const src = mediaUrl(asset);
  const save = useChange(async () => {
    await db.update("media_assets", asset.id, value);
    onClose();
  }, "Saved");
  const remove = useChange(async () => {
    await deleteAssets([asset]);
    onClose();
  }, "Deleted");
  return (
    <Dialog open onOpenChange={(o) => (o ? null : onClose())}>
      <DialogContent className="max-h-[92dvh] max-w-[min(94vw,36rem)] overflow-y-auto">
        <DialogHeader className="pr-6 text-left">
          <DialogTitle className="font-display text-3xl font-medium">
            {asset.display_name}
          </DialogTitle>
          <DialogDescription>
            {places.length ? `Used in ${places.join(", ")}` : "Not used on the website yet"}
          </DialogDescription>
        </DialogHeader>
        {asset.kind === "image" && src ? (
          <img
            src={src}
            alt={asset.alt_text}
            className="max-h-[45dvh] w-full bg-background object-contain"
          />
        ) : asset.kind === "audio" && src ? (
          <audio src={src} controls className="w-full" />
        ) : asset.kind === "video" && src ? (
          <video src={src} controls className="max-h-[45dvh] w-full bg-black" />
        ) : asset.external_url ? (
          <a
            href={asset.external_url}
            target="_blank"
            rel="noreferrer"
            className="break-all text-primary underline underline-offset-4"
          >
            {asset.external_url}
          </a>
        ) : null}
        <Fields fields={fields} value={value} onChange={setValue} />
        <div className="flex justify-between gap-2">
          <Button variant="ghost" onClick={() => setConfirming(true)} disabled={remove.isPending}>
            <Trash2 /> Delete
          </Button>
          <Button
            onClick={() => save.mutate(undefined)}
            disabled={save.isPending || Boolean(problemWith(fields, value))}
          >
            Save
          </Button>
        </div>
        <Confirm
          open={confirming}
          title="Delete this file?"
          action="Delete"
          onConfirm={() => remove.mutate(undefined)}
          onClose={() => setConfirming(false)}
        >
          {places.length
            ? `It will disappear from: ${places.join(", ")}. This can't be undone.`
            : "It isn't used anywhere. This can't be undone."}
        </Confirm>
      </DialogContent>
    </Dialog>
  );
}

const filters = [
  { key: "all", label: "Everything" },
  { key: "image", label: "Photographs" },
  { key: "audio", label: "Recordings" },
  { key: "video", label: "Videos" },
] as const;

export function Library() {
  const { data, isPending, error, refetch } = useMedia();
  const usage = useUsage();
  const [filter, setFilter] = useState<(typeof filters)[number]["key"]>("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const shown = (data ?? []).filter(
    (m) => filter === "all" || m.kind === filter || (filter === "video" && m.kind === "embed"),
  );
  const open = data?.find((m) => m.id === openId);
  const used = (data ?? []).reduce(
    (sum, m) => sum + (m.storage_path?.startsWith("photos/m-") ? 0 : Number(m.size_bytes ?? 0)),
    0,
  );
  return (
    <>
      <PageTitle title="Library" actions={<UploadButton multiple label="Upload files" />}>
        Every photograph, recording and video you&apos;ve added. {(used / 1024 / 1024).toFixed(1)}{" "}
        MB used of the free plan&apos;s 1 GB.
      </PageTitle>
      <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-3">
        {filters.map((f) => (
          <button
            key={f.key}
            type="button"
            aria-pressed={filter === f.key}
            onClick={() => setFilter(f.key)}
            className={cn(
              "border-b pb-0.5 transition-colors",
              filter === f.key
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {f.label}
          </button>
        ))}
        <div className="flex w-full sm:ml-auto sm:max-w-sm">
          <VideoLinkForm />
        </div>
      </div>
      {isPending ? (
        <Loading />
      ) : error ? (
        <LoadError error={error} retry={() => void refetch()} />
      ) : shown.length === 0 ? (
        <Empty title="Nothing here yet" />
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {shown.map((m) => (
            <li key={m.id}>
              <button
                type="button"
                onClick={() => setOpenId(m.id)}
                className="group block w-full text-left outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Thumb
                  asset={m}
                  className="aspect-square w-full transition-opacity group-hover:opacity-80"
                />
                <span className="mt-2 block truncate text-base">{m.display_name}</span>
                <span className="block truncate text-sm text-muted-foreground">
                  {[
                    m.kind === "embed" ? "Video link" : lengthLabel(m.duration_seconds),
                    usage.get(m.id)?.join(", ") ?? "Not used",
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {open ? (
        <Details
          key={open.id}
          asset={open}
          places={usage.get(open.id) ?? []}
          onClose={() => setOpenId(null)}
        />
      ) : null}
    </>
  );
}
