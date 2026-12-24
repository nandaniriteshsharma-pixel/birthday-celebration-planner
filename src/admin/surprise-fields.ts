import type { Field } from "./fields";

/** What can be edited in each surprise, keyed by its name in the database. */
export const surprises: Record<string, { about: string; fields: Field[] }> = {
  cake: {
    about: "Home page. Visitors tap the candles to blow them out.",
    fields: [
      { name: "candles", label: "Candles", type: "number", min: 1, max: 9, half: true },
      { name: "hint", label: "Hint" },
      { name: "remaining_suffix", label: "After the number of candles left" },
      { name: "done_message", label: "When all are out" },
      { name: "relight_label", label: "Button to light them again", half: true },
    ],
  },
  envelope: {
    about: "Guestbook page. Breaking the wax seal opens a hidden letter.",
    fields: [
      { name: "cover_title", label: "Written on the front", half: true },
      { name: "cover_small", label: "Small line above it", half: true },
      { name: "hint", label: "Hint under the seal", half: true },
      { name: "seal_letter", label: "Letter on the seal", half: true },
      { name: "letter", label: "The secret letter", type: "textarea", rows: 5, required: true },
    ],
  },
  quiz: {
    about: "Messages page. The right answer never leaves the database until someone gets it.",
    fields: [
      { name: "label", label: "Small line on top", half: true },
      { name: "prompt", label: "Question", half: true },
      { name: "quote", label: "The quote", type: "textarea", rows: 3, required: true },
      { name: "options", label: "Choices, one per line", type: "lines", required: true },
      { name: "answer", label: "Right answer", type: "choice", from: "options", required: true },
      { name: "correct_reply", label: "When they get it right" },
      { name: "wrong_reply", label: "When they get it wrong" },
    ],
  },
  hidden_photo: {
    about: "Memories page. A dark photograph that develops when tapped.",
    fields: [
      { name: "media_id", label: "Photograph", type: "media", kind: "image", required: true },
      { name: "caption_before", label: "Caption before", half: true },
      { name: "caption_after", label: "Caption after", half: true },
      {
        name: "alt_after",
        label: "What's in the photograph",
        help: "Read aloud to people who can't see it.",
      },
    ],
  },
  seals: {
    about: "Every page. A tiny wax seal hides on each one, and the footer keeps count.",
    fields: [
      { name: "label", label: "Heading in the footer", half: true },
      { name: "seal_letter", label: "Letter on the seals", half: true },
      {
        name: "progress",
        label: "Progress line",
        help: "{found} and {total} turn into numbers.",
      },
      { name: "complete", label: "When all are found" },
    ],
  },
};
