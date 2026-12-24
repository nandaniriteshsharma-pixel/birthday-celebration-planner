import type { Content } from "@/lib/site";
import type { CollectionTable } from "./data";
import type { Field } from "./fields";
import type { MediaKind } from "./uploads";

export type Collection = {
  table: CollectionTable;
  title: string;
  singular: string;
  plural: string;
  intro: string;
  viewPath: "/" | "/guestbook" | "/messages" | "/memories";
  fields: Field[];
  defaults: Content;
  primary: (row: Content) => string;
  secondary: (row: Content) => string;
  mediaField?: string;
  /** Adds one item per uploaded file. */
  bulk?: { kind: MediaKind; label: string };
  /** Something still missing before the item is complete. */
  missing?: (row: Content) => string | null;
};

const s = (v: unknown) => (typeof v === "string" ? v : "");

export const collections = {
  memories: {
    table: "memories",
    title: "Memories",
    singular: "memory",
    plural: "memories",
    intro: "The wall of Polaroids. Each photograph needs a caption, and a “when” if you like.",
    viewPath: "/memories",
    bulk: { kind: "image", label: "Add photographs" },
    mediaField: "media_id",
    fields: [
      { name: "media_id", label: "Photograph", type: "media", kind: "image", required: true },
      { name: "caption", label: "Caption", placeholder: "the terrace that heard everything" },
      { name: "when_label", label: "When", placeholder: "Some monsoon", half: true },
      { name: "aspect", label: "Shape", type: "shape" },
    ],
    defaults: { media_id: null, caption: "", when_label: "", aspect: "aspect-[4/5]" },
    primary: (r) => s(r["caption"]) || "No caption yet",
    secondary: (r) => s(r["when_label"]),
    missing: (r) => (r["media_id"] ? null : "Needs a photograph"),
  },
  guestbook_entries: {
    table: "guestbook_entries",
    title: "Guestbook notes",
    singular: "note",
    plural: "notes",
    intro: "Paper notes on the Guestbook page. Notes sent by visitors land here once approved.",
    viewPath: "/guestbook",
    fields: [
      { name: "author_name", label: "From", required: true, half: true },
      { name: "relation", label: "Who they are", placeholder: "college", half: true },
      { name: "message", label: "Note", type: "textarea", rows: 5, required: true },
    ],
    defaults: { author_name: "", relation: "", message: "" },
    primary: (r) => s(r["author_name"]),
    secondary: (r) => s(r["message"]),
  },
  guestbook_photos: {
    table: "guestbook_photos",
    title: "Guestbook photos",
    singular: "photo",
    plural: "photos",
    intro: "Photographs people brought along, shown below the notes on the Guestbook page.",
    viewPath: "/guestbook",
    bulk: { kind: "image", label: "Add photographs" },
    mediaField: "media_id",
    fields: [
      { name: "media_id", label: "Photograph", type: "media", kind: "image", required: true },
      { name: "caption", label: "Caption", placeholder: "from college — proof it happened" },
      { name: "aspect", label: "Shape", type: "shape" },
    ],
    defaults: { media_id: null, caption: "", aspect: "aspect-square" },
    primary: (r) => s(r["caption"]) || "No caption yet",
    secondary: () => "",
    missing: (r) => (r["media_id"] ? null : "Needs a photograph"),
  },
  letters: {
    table: "letters",
    title: "Letters",
    singular: "letter",
    plural: "letters",
    intro: "The long ones, on the Messages page.",
    viewPath: "/messages",
    fields: [
      { name: "author_name", label: "From", required: true, half: true },
      { name: "title", label: "Title", half: true },
      { name: "body", label: "Letter", type: "textarea", rows: 10, required: true },
    ],
    defaults: { author_name: "", title: "", body: "" },
    primary: (r) => s(r["title"]) || `A letter from ${s(r["author_name"])}`,
    secondary: (r) => `from ${s(r["author_name"])}`,
  },
  wishes: {
    table: "wishes",
    title: "Wishes",
    singular: "wish",
    plural: "wishes",
    intro: "One-line wishes on small paper slips, on the Messages page.",
    viewPath: "/messages",
    fields: [
      { name: "author_name", label: "From", required: true },
      { name: "body", label: "Wish", type: "textarea", rows: 2, required: true },
    ],
    defaults: { author_name: "", body: "" },
    primary: (r) => s(r["body"]),
    secondary: (r) => `from ${s(r["author_name"])}`,
  },
  audio_messages: {
    table: "audio_messages",
    title: "Voice notes",
    singular: "voice note",
    plural: "voice notes",
    intro: "Recordings on the Messages page. The length fills itself in when you add a recording.",
    viewPath: "/messages",
    mediaField: "media_id",
    fields: [
      {
        name: "media_id",
        label: "Recording",
        type: "media",
        kind: "audio",
        help: "MP3 and M4A play on every phone. WhatsApp voice notes (.opus) may not play on older iPhones.",
      },
      { name: "author_name", label: "From", required: true, half: true },
      { name: "title", label: "Title", placeholder: "The one where she sings", half: true },
      { name: "description", label: "Line underneath (optional)" },
      { name: "length_label", label: "Length", placeholder: "1:12", half: true },
    ],
    defaults: { media_id: null, author_name: "", title: "", description: "", length_label: "" },
    primary: (r) => s(r["title"]) || "Untitled",
    secondary: (r) =>
      [`from ${s(r["author_name"])}`, s(r["length_label"])].filter(Boolean).join(" · "),
    missing: (r) => (r["media_id"] ? null : "No recording yet"),
  },
  videos: {
    table: "videos",
    title: "Films",
    singular: "film",
    plural: "films",
    intro:
      "Films you can place on the Home and Messages pages. Choose which film goes where under Page text.",
    viewPath: "/",
    mediaField: "media_id",
    fields: [
      { name: "title", label: "Title", required: true },
      {
        name: "media_id",
        label: "Video",
        type: "media",
        kind: "video",
        help: "Under 50 MB, or a YouTube or Vimeo link. An “Unlisted” YouTube video stays out of search.",
      },
      {
        name: "poster_media_id",
        label: "Cover picture (optional)",
        type: "media",
        kind: "image",
      },
      { name: "description", label: "Line under the film (optional)" },
      { name: "empty_note", label: "Line shown until a video is added" },
    ],
    defaults: {
      title: "",
      media_id: null,
      poster_media_id: null,
      description: "",
      empty_note: "the reel is still being cut — it will play right here",
    },
    primary: (r) => s(r["title"]) || "Untitled",
    secondary: (r) => s(r["description"]),
    missing: (r) => (r["media_id"] ? null : "No video yet"),
  },
} as const satisfies Record<CollectionTable, Collection>;
