import type { ComponentType } from "react";
import { text, type PageSlug, type Section } from "@/lib/site";
import { useSite } from "../site-context";
import { Envelope, GuestbookNotes, GuestbookPhotos } from "./guestbook";
import { Cake, Chapters, Film, Hero } from "./home";
import { IntroSection } from "./intro";
import { MemoryWall } from "./memories";
import { Letters, Quiz, VoiceNotes, Wishes } from "./messages";
import { SignForm } from "./sign-form";
import type { SectionProps } from "./types";

const registry: Record<string, ComponentType<SectionProps>> = {
  hero: Hero,
  cake: Cake,
  film: Film,
  chapters: Chapters,
  page_intro: IntroSection,
  guestbook_notes: GuestbookNotes,
  guestbook_photos: GuestbookPhotos,
  sign_form: SignForm,
  envelope: Envelope,
  letters: Letters,
  wishes: Wishes,
  voice_notes: VoiceNotes,
  quiz: Quiz,
  memory_wall: MemoryWall,
};

const numerals = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x"];

/** Draws a page from its published sections, in the order set in the dashboard. */
export function PageSections({ slug }: { slug: PageSlug }) {
  const site = useSite();
  const lists: Record<string, unknown[]> = {
    guestbook_notes: site.guestbook_entries,
    guestbook_photos: site.guestbook_photos,
    letters: site.letters,
    wishes: site.wishes,
    voice_notes: site.audio_messages,
  };
  const isEmpty = (s: Section) =>
    lists[s.type]?.length === 0 ||
    (s.type === "envelope" && !site.challenges["envelope"]) ||
    (s.type === "quiz" && !site.challenges["quiz"]) ||
    (s.type === "film" && !site.videos.some((v) => v.id === s.content["video_id"]));
  let count = 0;
  return (
    <>
      {site.sections
        .filter((s) => s.page_slug === slug && !isEmpty(s))
        .map((section) => {
          const Component = registry[section.type];
          if (!Component) return null;
          const no = text(section.content, "label") ? `${numerals[count++] ?? count}.` : "";
          return <Component key={section.id} section={section} no={no} />;
        })}
    </>
  );
}
