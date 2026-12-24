import type { Field } from "./fields";

const label: Field = { name: "label", label: "Small heading on the line", half: true };
const heading: Field[] = [
  { name: "heading", label: "Heading", half: true },
  { name: "heading_accent", label: "Heading, gold part", half: true },
];
const body: Field = { name: "body", label: "Paragraph", type: "textarea" };
const handwritten: Field = { name: "handwritten", label: "Handwritten line" };

/** What can be edited in each kind of section, keyed by the section's type. */
export const sectionFields: Record<string, Field[]> = {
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
    { name: "note_tab", label: "Choice 1: a note", half: true },
    { name: "wish_tab", label: "Choice 2: a wish", half: true },
    { name: "name_label", label: "Above the name box", half: true },
    { name: "relation_label", label: "Above the “how you know” box", half: true },
    { name: "relation_hint", label: "Example inside that box", half: true },
    { name: "note_label", label: "Above the note box", half: true },
    { name: "wish_label", label: "Above the wish box", half: true },
    { name: "photo_label", label: "Link to add a photo", half: true },
    { name: "thank_you", label: "After someone sends a note" },
    { name: "again_label", label: "Button to write again", half: true },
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

export const pageFields: Field[] = [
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
