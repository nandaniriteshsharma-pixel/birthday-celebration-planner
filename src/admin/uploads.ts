import { prepareImage } from "@/lib/image";
import { parseVideoLink } from "@/lib/site";
import { siteDb } from "@/lib/site-db";
import { db, type MediaAsset } from "./data";

export const MAX_FILE = 50 * 1024 * 1024;
export type MediaKind = "image" | "audio" | "video";

const audioTypes: Record<string, string> = {
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
  aac: "audio/aac",
  wav: "audio/wav",
  ogg: "audio/ogg",
  opus: "audio/ogg",
  oga: "audio/ogg",
  weba: "audio/webm",
  amr: "audio/amr",
};
const videoTypes: Record<string, string> = {
  mp4: "video/mp4",
  m4v: "video/mp4",
  mov: "video/quicktime",
  webm: "video/webm",
};

export const accept: Record<MediaKind, string> = {
  image: "image/jpeg,image/png,image/webp,image/gif",
  audio: "audio/*,.mp3,.m4a,.ogg,.opus,.wav,.aac",
  video: "video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm",
};

function kindOf(file: File): { kind: MediaKind; type: string; ext: string } {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (file.type.startsWith("image/")) return { kind: "image", type: file.type, ext };
  // Phones often leave voice notes without a type, so the file ending decides.
  if (audioTypes[ext]) return { kind: "audio", type: audioTypes[ext], ext };
  if (file.type.startsWith("video/") || videoTypes[ext])
    return { kind: "video", type: videoTypes[ext] ?? file.type, ext };
  if (file.type.startsWith("audio/")) return { kind: "audio", type: file.type, ext };
  throw new Error(`“${file.name}” isn't a photo, recording or video this site can use.`);
}

function readableName(file: File) {
  return (
    file.name
      .replace(/\.[^.]+$/, "")
      .replace(/[_-]+/g, " ")
      .trim()
      .slice(0, 120) || "Untitled"
  );
}

/** Reads length (and a still frame for videos). Never fails: details are optional. */
function inspect(file: File, kind: "audio" | "video") {
  return new Promise<{ duration: number | null; frame: Blob | null; w: number; h: number }>(
    (resolve) => {
      const url = URL.createObjectURL(file);
      const el = document.createElement(kind);
      let settled = false;
      const finish = (duration: number | null, frame: Blob | null = null, w = 0, h = 0) => {
        if (settled) return;
        settled = true;
        URL.revokeObjectURL(url);
        resolve({ duration, frame, w, h });
      };
      const length = () => (Number.isFinite(el.duration) ? el.duration : null);
      setTimeout(() => finish(length()), 8000);
      el.onerror = () => finish(null);
      el.preload = "auto";
      el.muted = true;
      if (el instanceof HTMLVideoElement) {
        el.playsInline = true;
        el.onloadeddata = () => {
          el.currentTime = Math.min(1, (length() ?? 2) / 2);
        };
        el.onseeked = () => {
          const canvas = document.createElement("canvas");
          canvas.width = el.videoWidth;
          canvas.height = el.videoHeight;
          canvas.getContext("2d")?.drawImage(el, 0, 0);
          canvas.toBlob(
            (b) => finish(length(), b, el.videoWidth, el.videoHeight),
            "image/jpeg",
            0.85,
          );
        };
      } else {
        el.onloadedmetadata = () => finish(length());
      }
      el.src = url;
    },
  );
}

async function store(path: string, body: Blob, contentType: string) {
  const { error } = await siteDb()
    .storage.from("media")
    .upload(path, body, { contentType, cacheControl: "31536000" });
  if (error) throw error;
}

async function addAsset(row: Record<string, unknown>) {
  const [asset] = await db.insert("media_assets", row);
  return asset as unknown as MediaAsset;
}

/** Uploads one file to the library and returns its library entry. */
export async function uploadFile(file: File, only?: MediaKind): Promise<MediaAsset> {
  const { kind, type, ext } = kindOf(file);
  if (only && kind !== only)
    throw new Error(
      `“${file.name}” is ${kind === "image" ? "a photo" : kind === "audio" ? "a recording" : "a video"}. Choose ${only === "image" ? "a photo" : only === "audio" ? "a recording" : "a video"} here.`,
    );
  const base = {
    kind,
    bucket: "media",
    display_name: readableName(file),
    original_filename: file.name.slice(0, 200),
  };
  const id = crypto.randomUUID();

  if (kind === "image") {
    const image = await prepareImage(file);
    const mime = image.blob.type || "image/jpeg";
    const path = `photos/${id}.${mime === "image/gif" ? "gif" : "jpg"}`;
    await store(path, image.blob, mime);
    return addAsset({
      ...base,
      storage_path: path,
      mime_type: mime,
      size_bytes: image.blob.size,
      width: image.width,
      height: image.height,
    });
  }

  if (file.size > MAX_FILE)
    throw new Error(
      kind === "video"
        ? `“${file.name}” is over 50 MB. Put it on YouTube as “Unlisted” and add the link instead.`
        : `“${file.name}” is over 50 MB. Try a shorter recording.`,
    );
  const details = await inspect(file, kind);
  const path = `${kind === "audio" ? "audio" : "videos"}/${id}.${ext || "bin"}`;
  await store(path, file, type);

  let poster: string | null = null;
  if (details.frame) {
    const posterPath = `photos/${id}-still.jpg`;
    await store(posterPath, details.frame, "image/jpeg");
    poster = (
      await addAsset({
        kind: "image",
        bucket: "media",
        storage_path: posterPath,
        display_name: `${base.display_name} (still)`.slice(0, 120),
        alt_text: "",
        mime_type: "image/jpeg",
        size_bytes: details.frame.size,
        width: details.w,
        height: details.h,
      })
    ).id;
  }
  return addAsset({
    ...base,
    storage_path: path,
    mime_type: type,
    size_bytes: file.size,
    duration_seconds: details.duration,
    width: details.w || null,
    height: details.h || null,
    poster_media_id: poster,
  });
}

export async function addVideoLink(link: string, name: string): Promise<MediaAsset> {
  const parsed = parseVideoLink(link);
  if (!parsed) throw new Error("That isn't a YouTube or Vimeo video link.");
  const url =
    parsed.provider === "youtube"
      ? `https://www.youtube.com/watch?v=${parsed.id}`
      : `https://vimeo.com/${parsed.id}${parsed.hash ? `/${parsed.hash}` : ""}`;
  return addAsset({
    kind: "embed",
    external_url: url,
    embed_provider: parsed.provider,
    display_name: name.trim() || (parsed.provider === "youtube" ? "YouTube video" : "Vimeo video"),
  });
}

export async function deleteAssets(assets: MediaAsset[]) {
  await db.remove(
    "media_assets",
    assets.map((a) => a.id),
  );
  const paths = assets.flatMap((a) =>
    a.bucket === "media" && a.storage_path ? [a.storage_path] : [],
  );
  if (paths.length) {
    const { error } = await siteDb().storage.from("media").remove(paths);
    if (error) console.error("file cleanup failed", error);
  }
}

export function lengthLabel(seconds: number | null | undefined): string {
  if (!seconds) return "";
  const total = Math.round(Number(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

/** Uploads several files, a few at a time, and reports the ones that failed. */
export async function uploadMany(files: File[], only?: MediaKind, onStep?: (done: number) => void) {
  const queue = files.map((file, index) => ({ file, index }));
  const assets: (MediaAsset | undefined)[] = [];
  const failed: string[] = [];
  let done = 0;
  const worker = async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      try {
        assets[job.index] = await uploadFile(job.file, only);
      } catch (e) {
        console.error(e);
        failed.push(e instanceof Error ? e.message : `“${job.file.name}” didn't upload.`);
      }
      onStep?.(++done);
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  return { assets: assets.filter((a): a is MediaAsset => Boolean(a)), failed };
}
