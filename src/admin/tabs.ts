export const tabs = [
  "overview",
  "inbox",
  "memories",
  "guestbook_entries",
  "guestbook_photos",
  "letters",
  "wishes",
  "audio_messages",
  "videos",
  "pages",
  "surprises",
  "library",
  "settings",
] as const;

export type Tab = (typeof tabs)[number];
export const isTab = (value: unknown): value is Tab => tabs.includes(value as Tab);
