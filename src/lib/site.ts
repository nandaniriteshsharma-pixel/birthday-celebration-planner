import { bundledPhotos } from "./content";
import { SITE_DB_KEY, SITE_DB_URL } from "./site-config";

export type Content = Record<string, unknown>;

export type Media = {
  kind: "image" | "video" | "audio" | "embed";
  bucket: string | null;
  storage_path: string | null;
  external_url: string | null;
  embed_provider: "youtube" | "vimeo" | null;
  alt_text: string;
  width: number | null;
  height: number | null;
  duration_seconds: number | null;
  poster_media_id: string | null;
};

export type Section = {
  id: string;
  page_slug: PageSlug;
  key: string;
  type: string;
  content: Content;
};

export type PageSlug = "home" | "guestbook" | "messages" | "memories";

export type PageInfo = {
  slug: PageSlug;
  nav_label: string;
  tab_title: string;
  meta_description: string;
  share_title: string;
  share_description: string;
  share_media_id: string | null;
};

export type SiteContent = {
  settings: Content;
  pages: PageInfo[];
  sections: Section[];
  media: Record<string, Media>;
  memories: {
    id: string;
    media_id: string;
    caption: string;
    when_label: string;
    aspect: string;
  }[];
  guestbook_entries: { id: string; author_name: string; relation: string; message: string }[];
  guestbook_photos: { id: string; media_id: string; caption: string; aspect: string }[];
  letters: { id: string; author_name: string; title: string; body: string }[];
  wishes: { id: string; author_name: string; body: string }[];
  audio_messages: {
    id: string;
    media_id: string | null;
    author_name: string;
    title: string;
    description: string;
    length_label: string;
  }[];
  videos: {
    id: string;
    media_id: string | null;
    poster_media_id: string | null;
    title: string;
    description: string;
    empty_note: string;
  }[];
  challenges: Record<string, Content>;
};

export const pagePaths = {
  home: "/",
  guestbook: "/guestbook",
  messages: "/messages",
  memories: "/memories",
} as const satisfies Record<PageSlug, string>;

/** Photo shapes. The class names must appear here in full so Tailwind generates them. */
export const photoShapes = [
  { value: "aspect-[4/5]", label: "Portrait", ratio: 4 / 5 },
  { value: "aspect-square", label: "Square", ratio: 1 },
  { value: "aspect-[3/2]", label: "Landscape", ratio: 3 / 2 },
  { value: "aspect-[16/9]", label: "Wide", ratio: 16 / 9 },
] as const;

export function closestShape(width: number, height: number): string {
  const ratio = width / height;
  return photoShapes.reduce((best, s) =>
    Math.abs(Math.log(s.ratio / ratio)) < Math.abs(Math.log(best.ratio / ratio)) ? s : best,
  ).value;
}

export function text(content: Content | undefined, key: string, fallback = ""): string {
  const value = content?.[key];
  return typeof value === "string" ? value : fallback;
}

/** The letter pressed into the wax seals. */
export function sealLetter(challenge: Content | undefined, settings: Content): string {
  return text(challenge, "seal_letter") || text(settings, "person_name").slice(0, 1).toUpperCase();
}

export function items(content: Content | undefined, key: string): Content[] {
  const value = content?.[key];
  return Array.isArray(value) ? (value as Content[]) : [];
}

export function mediaUrl(media: Pick<Media, "bucket" | "storage_path"> | undefined): string | null {
  if (!media?.storage_path || !media.bucket) return null;
  return (
    bundledPhotos[media.storage_path] ??
    `${SITE_DB_URL}/storage/v1/object/public/${media.bucket}/${media.storage_path}`
  );
}

export function embedUrl(media: Media | undefined): string | null {
  if (media?.kind !== "embed" || !media.external_url) return null;
  const parsed = parseVideoLink(media.external_url);
  if (!parsed) return null;
  return parsed.provider === "youtube"
    ? `https://www.youtube-nocookie.com/embed/${parsed.id}?autoplay=1&rel=0`
    : `https://player.vimeo.com/video/${parsed.id}?autoplay=1${parsed.hash ? `&h=${parsed.hash}` : ""}`;
}

export function parseVideoLink(
  link: string,
): { provider: "youtube" | "vimeo"; id: string; hash?: string } | null {
  const yt =
    /(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/.exec(
      link,
    );
  if (yt?.[1]) return { provider: "youtube", id: yt[1] };
  const vimeo =
    /vimeo\.com\/(?:video\/|channels\/[\w-]+\/)?(\d{6,})(?:\/([0-9a-f]+)|.*?[?&]h=([0-9a-f]+))?/.exec(
      link,
    );
  if (vimeo?.[1]) {
    const hash = vimeo[2] ?? vimeo[3];
    return hash ? { provider: "vimeo", id: vimeo[1], hash } : { provider: "vimeo", id: vimeo[1] };
  }
  return null;
}

/** Call a public database function without loading the full Supabase client. */
export async function publicRpc<T>(name: string, args: Record<string, unknown> = {}): Promise<T> {
  const res = await fetch(`${SITE_DB_URL}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: { apikey: SITE_DB_KEY, "Content-Type": "application/json" },
    body: JSON.stringify(args),
  });
  if (!res.ok) throw new Error(`${name} failed (${res.status}): ${await res.text()}`);
  return (await res.json()) as T;
}

/** Everything published on the site. Null when the database can't be reached. */
export async function loadSiteContent(): Promise<SiteContent | null> {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      return await publicRpc<SiteContent>("get_site_content");
    } catch (error) {
      console.error("[site] could not load content", error);
      if (attempt === 0) await new Promise((r) => setTimeout(r, 400));
    }
  }
  return null;
}

type HeadMatch = { routeId?: string; loaderData?: unknown };

/** Title, description and share card for a page, from the dashboard's page settings. */
export function pageHead(matches: readonly HeadMatch[], slug: PageSlug) {
  const site = matches[0]?.loaderData as SiteContent | null | undefined;
  const page = site?.pages.find((p) => p.slug === slug);
  if (!site || !page) return {};
  const title = page.share_title || page.tab_title;
  const description = page.share_description || page.meta_description;
  const share = page.share_media_id ? mediaUrl(site.media[page.share_media_id]) : null;
  return {
    meta: [
      { title: page.tab_title },
      { name: "description", content: page.meta_description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      // Link previews need a full address, so only uploaded photos can be used.
      ...(share?.startsWith("https://")
        ? [
            { property: "og:image", content: share },
            { name: "twitter:image", content: share },
          ]
        : []),
    ],
  };
}
