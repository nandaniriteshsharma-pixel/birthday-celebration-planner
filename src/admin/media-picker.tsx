import { AudioLines, Film, ImageIcon, Link2, Loader2, Upload } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { mediaUrl } from "@/lib/site";
import { cn } from "@/lib/utils";
import { useChange, useMedia, type MediaAsset } from "./data";
import { Empty, Loading } from "./ui";
import { accept, addVideoLink, lengthLabel, uploadMany, type MediaKind } from "./uploads";

export function matchesKind(asset: MediaAsset, kind: MediaKind) {
  return asset.kind === kind || (kind === "video" && asset.kind === "embed");
}

export function Thumb({ asset, className }: { asset: MediaAsset | undefined; className?: string }) {
  const { data } = useMedia();
  const still =
    asset?.kind === "image" ? asset : data?.find((m) => m.id === asset?.poster_media_id);
  const src = mediaUrl(still);
  const Icon = asset?.kind === "audio" ? AudioLines : asset?.kind === "image" ? ImageIcon : Film;
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center overflow-hidden bg-secondary text-primary",
        className,
      )}
    >
      {src ? (
        <img src={src} alt="" loading="lazy" className="size-full object-cover" />
      ) : (
        <Icon className="size-5" strokeWidth={1.5} aria-hidden="true" />
      )}
    </span>
  );
}

export function UploadButton({
  kind,
  multiple = false,
  label,
  variant = "default",
  onDone,
}: {
  kind?: MediaKind;
  multiple?: boolean;
  label: string;
  variant?: "default" | "outline";
  onDone?: (assets: MediaAsset[]) => void | Promise<void>;
}) {
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const upload = useChange(async (files: File[]) => {
    setProgress({ done: 0, total: files.length });
    try {
      const { assets, failed } = await uploadMany(files, kind, (done) =>
        setProgress({ done, total: files.length }),
      );
      failed.slice(0, 3).forEach((message) => toast.error(message, { duration: 9000 }));
      if (failed.length > 3) toast.error(`${failed.length - 3} more files didn't upload.`);
      if (assets.length) await onDone?.(assets);
    } finally {
      setProgress(null);
    }
  });
  return (
    <Button variant={variant} asChild>
      <label
        className={cn(
          "focus-within:ring-2 focus-within:ring-ring",
          progress && "pointer-events-none opacity-70",
        )}
      >
        {progress ? <Loader2 className="animate-spin" /> : <Upload />}
        {progress
          ? progress.total > 1
            ? `Uploading ${progress.done} of ${progress.total}…`
            : "Uploading…"
          : label}
        <input
          type="file"
          className="sr-only"
          multiple={multiple}
          accept={kind ? accept[kind] : Object.values(accept).join(",")}
          disabled={Boolean(progress)}
          onChange={(e) => {
            const files = [...(e.target.files ?? [])];
            e.target.value = "";
            if (files.length) upload.mutate(files);
          }}
        />
      </label>
    </Button>
  );
}

export function VideoLinkForm({ onAdded }: { onAdded?: (asset: MediaAsset) => void }) {
  const [link, setLink] = useState("");
  const add = useChange(async () => {
    const asset = await addVideoLink(link, "");
    setLink("");
    onAdded?.(asset);
  }, "Video link added");
  return (
    <form
      className="flex min-w-0 flex-1 gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (link.trim()) add.mutate(undefined);
      }}
    >
      <Input
        value={link}
        onChange={(e) => setLink(e.target.value)}
        placeholder="Paste a YouTube or Vimeo link"
        aria-label="YouTube or Vimeo link"
        className="min-w-0"
      />
      <Button type="submit" variant="outline" disabled={!link.trim() || add.isPending}>
        <Link2 /> Add
      </Button>
    </form>
  );
}

const nouns: Record<MediaKind, string> = {
  image: "photograph",
  audio: "recording",
  video: "video",
};

export function MediaPicker({
  kind,
  open,
  onClose,
  onPick,
}: {
  kind: MediaKind;
  open: boolean;
  onClose: () => void;
  onPick: (asset: MediaAsset) => void;
}) {
  const { data, isPending } = useMedia();
  const [search, setSearch] = useState("");
  const list = (data ?? []).filter(
    (m) =>
      matchesKind(m, kind) &&
      `${m.display_name} ${m.alt_text}`.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const pick = (asset: MediaAsset) => {
    onPick(asset);
    onClose();
  };
  return (
    <Dialog open={open} onOpenChange={(o) => (o ? null : onClose())}>
      <DialogContent className="flex max-h-[88dvh] max-w-[min(94vw,46rem)] flex-col">
        <DialogHeader className="text-left">
          <DialogTitle className="font-display text-3xl font-medium">
            Choose a {nouns[kind]}
          </DialogTitle>
          <DialogDescription>
            {kind === "audio"
              ? "MP3 and M4A recordings play on every phone."
              : kind === "video"
                ? "Upload up to 50 MB, or paste a link for anything longer."
                : "Upload a new one or reuse one from your library."}
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap gap-2">
          <UploadButton
            kind={kind}
            label={`Upload a ${nouns[kind]}`}
            onDone={([asset]) => {
              if (asset) pick(asset);
            }}
          />
          {kind === "video" ? (
            <VideoLinkForm onAdded={pick} />
          ) : (
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search your library"
              aria-label="Search your library"
              className="min-w-40 flex-1"
            />
          )}
        </div>
        <div className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1 pb-1">
          {isPending ? (
            <Loading />
          ) : list.length === 0 ? (
            <Empty title={search ? "Nothing matches" : `No ${nouns[kind]}s yet`} />
          ) : kind === "image" ? (
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
              {list.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => pick(m)}
                    aria-label={`Use ${m.display_name}`}
                    className="group block w-full outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Thumb
                      asset={m}
                      className="aspect-square w-full transition-opacity group-hover:opacity-75"
                    />
                    <span className="mt-1 block truncate text-xs text-muted-foreground">
                      {m.display_name}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <ul className="divide-y divide-border border border-border">
              {list.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => pick(m)}
                    className="flex w-full items-center gap-3 p-3 text-left hover:bg-accent"
                  >
                    <Thumb asset={m} className="size-12" />
                    <span className="min-w-0 flex-1 truncate">{m.display_name}</span>
                    <span className="text-sm text-muted-foreground">
                      {m.kind === "embed" ? "link" : lengthLabel(m.duration_seconds)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function MediaField({
  kind,
  value,
  onChange,
}: {
  kind: MediaKind;
  value: string | null;
  onChange: (id: string | null, asset: MediaAsset | null) => void;
}) {
  const { data } = useMedia();
  const [open, setOpen] = useState(false);
  const asset = data?.find((m) => m.id === value);
  const src = asset?.kind === "audio" || asset?.kind === "video" ? mediaUrl(asset) : null;
  return (
    <div>
      <div className="flex items-center gap-4">
        {asset ? <Thumb asset={asset} className="size-20" /> : null}
        <div className="min-w-0">
          {asset ? <p className="mb-2 truncate text-sm">{asset.display_name}</p> : null}
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
              {asset ? "Change" : `Choose a ${nouns[kind]}`}
            </Button>
            {asset ? (
              <Button type="button" variant="ghost" size="sm" onClick={() => onChange(null, null)}>
                Remove
              </Button>
            ) : null}
          </div>
        </div>
      </div>
      {src && asset?.kind === "audio" ? (
        <audio src={src} controls preload="metadata" className="mt-3 w-full" />
      ) : null}
      {src && asset?.kind === "video" ? (
        <video src={src} controls preload="metadata" className="mt-3 max-h-60 w-full bg-black" />
      ) : null}
      <MediaPicker
        kind={kind}
        open={open}
        onClose={() => setOpen(false)}
        onPick={(m) => onChange(m.id, m)}
      />
    </div>
  );
}
