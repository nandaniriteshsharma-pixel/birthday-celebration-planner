import { ArrowDown, ArrowUp, ExternalLink } from "lucide-react";
import { useState } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { pagePaths, type Content, type PageSlug } from "@/lib/site";
import { cn } from "@/lib/utils";
import { ContentForm } from "./content-form";
import { db, useChange, useRows, type PageRow, type SectionRow } from "./data";
import type { Field } from "./fields";
import { LoadError, Loading, PageTitle } from "./ui";

const label: Field = { name: "label", label: "Small heading on the line", half: true };
const heading: Field[] = [
  { name: "heading", label: "Heading", half: true },
  { name: "heading_accent", label: "Heading, gold part", half: true },
];
const body: Field = { name: "body", label: "Paragraph", type: "textarea" };
const handwritten: Field = { name: "handwritten", label: "Handwritten line" };

const sectionFields: Record<string, Field[]> = {
  hero: [
    { name: "kicker", label: "Small line on top" },
    { name: "headline_line1", label: "Headline, line 1", half: true },
    { name: "headline_accent", label: "Headline, line 2 (gold)", half: true },
    { name: "headline_line3", label: "Headline, line 3", half: true },
    handwritten,
    body,
    { name: "primary_button_label", label: "Button to the memories", half: true },
    { name: "secondary_link_label", label: "Link to the cake", half: true },
    { name: "collage_note", label: "Scribble above the photos", half: true },
    { name: "ticket_small", label: "Ticket, small line", half: true },
    { name: "ticket_title", label: "Ticket, big line", half: true },
    {
      name: "collage",
      label: "The five photographs",
      type: "group",
      titles: ["Top left", "Top right", "Middle", "Bottom left", "Bottom right"],
      fields: [
        { name: "media_id", label: "Photograph", type: "media", kind: "image" },
        { name: "caption", label: "Caption" },
        { name: "alt", label: "What's in it", help: "Read aloud to people who can't see it." },
      ],
    },
  ],
  cake: [
    label,
    { name: "cake_name", label: "Name on the cake", half: true },
    ...heading,
    body,
    handwritten,
  ],
  film: [
    label,
    { name: "video_id", label: "Which film", type: "video", half: true },
    ...heading,
    body,
    { name: "eyebrow", label: "Small line on the film", half: true },
    { name: "reel_label", label: "Corner label", half: true },
  ],
  chapters: [
    label,
    { name: "link_label", label: "Link text on each card", half: true },
    {
      name: "cards",
      label: "The three cards",
      type: "group",
      titles: ["The Guestbook card", "The Messages card", "The Memories card"],
      fields: [
        { name: "numeral", label: "Numeral" },
        { name: "title", label: "Title" },
        { name: "line", label: "Line", type: "textarea", rows: 2 },
      ],
    },
  ],
  page_intro: [{ name: "kicker", label: "Small line on top" }, ...heading, handwritten, body],
  guestbook_notes: [label],
  guestbook_photos: [label],
  sign_form: [
    label,
    { name: "button_label", label: "Button", half: true, required: true },
    ...heading,
    body,
    { name: "thank_you", label: "After someone sends a note" },
    { name: "closed_note", label: "When the guestbook is closed" },
  ],
  envelope: [label, { name: "footnote", label: "Line underneath" }],
  letters: [label, { name: "byline", label: "Line above each name", half: true }],
  wishes: [label],
  voice_notes: [
    label,
    { name: "side_prefix", label: "Before the letter (Side A)", half: true },
    { name: "from_prefix", label: "Before the name", half: true },
    { name: "empty_label", label: "Until a recording is added", half: true },
  ],
  memory_wall: [label, { name: "footnote", label: "Line under the wall" }],
};

const pageFields: Field[] = [
  { name: "nav_label", label: "Name in the menu", required: true, half: true },
  { name: "tab_title", label: "Browser tab title", required: true, half: true },
  { name: "meta_description", label: "Description for search engines", type: "textarea", rows: 2 },
  { name: "share_title", label: "Title when the link is shared", half: true },
  { name: "share_description", label: "Text when the link is shared", type: "textarea", rows: 2 },
  {
    name: "share_media_id",
    label: "Picture when the link is shared",
    type: "media",
    kind: "image",
    help: "Shows in WhatsApp and similar apps. Use a photo you uploaded, not a starter one.",
  },
];

const pinned = new Set(["hero", "page_intro"]);

export function PagesEditor() {
  const pages = useRows<PageRow>("pages");
  const sections = useRows<SectionRow>("page_sections");
  const [slug, setSlug] = useState<PageSlug>("home");

  const move = useChange(async (ids: string[]) => db.reorder("page_sections", ids));
  const toggle = useChange(async (s: SectionRow) =>
    db.update("page_sections", s.id, { is_visible: !s.is_visible }),
  );

  if (pages.isPending || sections.isPending) return <Loading />;
  if (pages.error || sections.error)
    return (
      <LoadError
        error={pages.error ?? sections.error}
        retry={() => {
          void pages.refetch();
          void sections.refetch();
        }}
      />
    );

  const page = pages.data.find((p) => p.slug === slug);
  const list = sections.data.filter((s) => s.page_id === page?.id);
  const shift = (index: number, by: number) => {
    const ids = list.map((s) => s.id);
    const [id] = ids.splice(index, 1);
    if (id) ids.splice(index + by, 0, id);
    move.mutate(ids);
  };

  return (
    <>
      <PageTitle
        title="Page text"
        actions={
          <Button variant="outline" asChild>
            <a href={pagePaths[slug]} target="_blank" rel="noreferrer">
              <ExternalLink /> View page
            </a>
          </Button>
        }
      >
        Headings and paragraphs on each page. You can also hide a section or change the order.
      </PageTitle>
      <div className="mb-6 flex flex-wrap gap-x-6 gap-y-2 border-b border-border">
        {pages.data.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={p.slug === slug}
            onClick={() => setSlug(p.slug)}
            className={cn(
              "-mb-px border-b-2 pb-2 font-display text-xl italic transition-colors",
              p.slug === slug
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {p.nav_label}
          </button>
        ))}
      </div>
      <Accordion key={slug} type="single" collapsible className="border border-border bg-card">
        {list.map((s, i) => {
          const fields = sectionFields[s.section_type];
          const canMoveUp = i > 0 && !pinned.has(list[i - 1]?.section_type ?? "");
          return (
            <AccordionItem key={s.id} value={s.id} className="px-4 last:border-b-0 sm:px-5">
              <div className="flex items-center gap-1 sm:gap-2 [&>h3]:min-w-0 [&>h3]:flex-1">
                <AccordionTrigger
                  disabled={!fields}
                  className="gap-3 py-4 text-left text-base hover:no-underline [&>svg]:order-first"
                >
                  <span className={cn("flex-1", !s.is_visible && "text-muted-foreground")}>
                    {s.admin_label}
                    {s.section_type === "quiz" ? (
                      <span className="block text-sm text-muted-foreground">
                        Edit the question under Surprises
                      </span>
                    ) : null}
                  </span>
                </AccordionTrigger>
                {pinned.has(s.section_type) ? null : (
                  <>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Move ${s.admin_label} up`}
                      disabled={!canMoveUp || move.isPending}
                      onClick={() => shift(i, -1)}
                    >
                      <ArrowUp />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Move ${s.admin_label} down`}
                      disabled={i === list.length - 1 || move.isPending}
                      onClick={() => shift(i, 1)}
                    >
                      <ArrowDown />
                    </Button>
                    <Switch
                      checked={s.is_visible}
                      aria-label={`Show ${s.admin_label}`}
                      onCheckedChange={() => toggle.mutate(s)}
                      className="ml-1"
                    />
                  </>
                )}
              </div>
              {fields ? (
                <AccordionContent className="pb-6 pt-2 text-base">
                  <ContentForm
                    value={s.content}
                    fields={fields}
                    history={{ table: "page_sections", id: s.id }}
                    onSave={(content) => db.update("page_sections", s.id, { content })}
                  />
                </AccordionContent>
              ) : null}
            </AccordionItem>
          );
        })}
        {page ? (
          <AccordionItem value="page" className="px-4 last:border-b-0 sm:px-5">
            <AccordionTrigger className="gap-3 py-4 text-left text-base hover:no-underline [&>svg]:order-first">
              <span className="flex-1">Menu name and link preview</span>
            </AccordionTrigger>
            <AccordionContent className="pb-6 pt-2 text-base">
              <ContentForm
                value={page as unknown as Content}
                fields={pageFields}
                onSave={(next) =>
                  db.update(
                    "pages",
                    page.id,
                    Object.fromEntries(
                      pageFields.map((f) => [
                        f.name,
                        next[f.name] ?? (f.type === "media" ? null : ""),
                      ]),
                    ),
                  )
                }
              />
            </AccordionContent>
          </AccordionItem>
        ) : null}
      </Accordion>
    </>
  );
}
