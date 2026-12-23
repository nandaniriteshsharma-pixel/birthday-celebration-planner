import { createContext, useContext, useMemo, type ReactNode } from "react";
import { mediaUrl, type Media, type PageSlug, type SiteContent } from "@/lib/site";

const SiteContext = createContext<SiteContent | null>(null);

export function SiteProvider({ site, children }: { site: SiteContent; children: ReactNode }) {
  return <SiteContext.Provider value={site}>{children}</SiteContext.Provider>;
}

export function useSite(): SiteContent {
  const site = useContext(SiteContext);
  if (!site) throw new Error("useSite must be used inside SiteProvider");
  return site;
}

export function usePhoto(id: unknown): { src: string; media: Media } | null {
  const { media } = useSite();
  return photoFrom(media, id);
}

export function photoFrom(media: SiteContent["media"], id: unknown) {
  const item = typeof id === "string" ? media[id] : undefined;
  const src = mediaUrl(item);
  return item && src ? { src, media: item } : null;
}

/** Each seal lives inside one section, so the total follows whichever sections are showing. */
const sealHomes: Record<string, PageSlug> = {
  hero: "home",
  guestbook_photos: "guestbook",
  wishes: "messages",
  memory_wall: "memories",
};

export function useSealTotal(): number {
  const site = useSite();
  return useMemo(() => {
    if (!site.challenges["seals"]) return 0;
    return site.sections.filter(
      (s) =>
        sealHomes[s.type] === s.page_slug &&
        !(s.type === "guestbook_photos" && site.guestbook_photos.length === 0) &&
        !(s.type === "wishes" && site.wishes.length === 0),
    ).length;
  }, [site]);
}
