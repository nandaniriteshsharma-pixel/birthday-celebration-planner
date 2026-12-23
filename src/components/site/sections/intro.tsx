import { useState } from "react";
import { text } from "@/lib/site";
import { PageIntro } from "../chrome";
import { Polaroid } from "../polaroid";
import { usePhoto, useSite } from "../site-context";
import type { SectionProps } from "./types";

/** Challenge 4: one frame hasn't been developed yet. Optional. */
function UndevelopedFrame() {
  const hidden = useSite().challenges["hidden_photo"];
  const photo = usePhoto(hidden?.["media_id"]);
  const [developed, setDeveloped] = useState(false);
  if (!hidden || !photo) return null;
  return (
    <div className="mt-12 flex justify-center px-5 lg:mt-10 lg:justify-end lg:px-10">
      <button
        type="button"
        onClick={() => setDeveloped(true)}
        aria-label={developed ? "The developed photograph" : "Develop the hidden photograph"}
        className="block w-56 text-left sm:w-64"
      >
        <Polaroid
          src={photo.src}
          alt={text(hidden, developed ? "alt_after" : "alt_before")}
          aspect="aspect-[4/5]"
          rotate={4}
          tape
          hover={!developed}
          imgClassName={developed ? "developed" : "undeveloped"}
          caption={text(hidden, developed ? "caption_after" : "caption_before")}
        />
      </button>
    </div>
  );
}

export function IntroSection({ section }: SectionProps) {
  const c = section.content;
  const intro = (
    <PageIntro
      kicker={text(c, "kicker")}
      title={
        <>
          {text(c, "heading")}{" "}
          <span className="italic text-primary">{text(c, "heading_accent")}</span>
        </>
      }
      note={text(c, "handwritten")}
    >
      {text(c, "body") ? <p className="whitespace-pre-line">{text(c, "body")}</p> : null}
    </PageIntro>
  );
  if (section.page_slug !== "memories") return intro;
  return (
    <div className="relative mx-auto grid max-w-7xl items-end lg:grid-cols-[minmax(0,1fr)_auto]">
      <div className="min-w-0">{intro}</div>
      <UndevelopedFrame />
    </div>
  );
}
