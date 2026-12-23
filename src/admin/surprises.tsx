import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { siteDb } from "@/lib/site-db";
import type { Content } from "@/lib/site";
import { ContentForm } from "./content-form";
import { db, useChange, useRows, type ChallengeRow } from "./data";
import type { Field } from "./fields";
import { LoadError, Loading, PageTitle } from "./ui";

const surprises: Record<string, { about: string; fields: Field[] }> = {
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

const secretKeys = ["answer", "correct_reply"];

async function save(row: ChallengeRow, next: Content) {
  if (row.key !== "quiz") return db.update("challenges", row.id, { content: next });
  if (!(next["options"] as string[]).includes(String(next["answer"])))
    throw new Error("Pick the right answer from the choices.");
  const { error } = await siteDb()
    .from("challenge_secrets")
    .upsert(
      {
        challenge_id: row.id,
        content: Object.fromEntries(secretKeys.map((k) => [k, next[k] ?? ""])),
      },
      { onConflict: "challenge_id" },
    );
  if (error) throw error;
  await db.update("challenges", row.id, {
    content: Object.fromEntries(Object.entries(next).filter(([k]) => !secretKeys.includes(k))),
  });
}

export function Surprises() {
  const { data, isPending, error, refetch } = useRows<ChallengeRow>("challenges", "id");
  const secrets = useRows<{ challenge_id: string; content: Content }>(
    "challenge_secrets",
    "challenge_id",
  );
  const toggle = useChange(async (c: ChallengeRow) => {
    await db.update("challenges", c.id, { enabled: !c.enabled });
    toast.success(c.enabled ? "Taken off the website" : "Back on the website");
  });
  if (isPending || secrets.isPending) return <Loading />;
  if (error || secrets.error)
    return (
      <LoadError
        error={error ?? secrets.error}
        retry={() => {
          void refetch();
          void secrets.refetch();
        }}
      />
    );
  return (
    <>
      <PageTitle title="Surprises">
        The small games hidden around the site. Switch off any you don&apos;t want.
      </PageTitle>
      <div className="space-y-6">
        {data.map((c) => {
          const config = surprises[c.key];
          if (!config) return null;
          const secret = secrets.data.find((s) => s.challenge_id === c.id)?.content;
          return (
            <section key={c.id} className="border border-border bg-card p-5 sm:p-6">
              <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-3xl font-medium leading-none">
                    {c.admin_label}
                  </h2>
                  <p className="mt-2 text-muted-foreground">{config.about}</p>
                </div>
                <Switch
                  checked={c.enabled}
                  aria-label={`Show ${c.admin_label}`}
                  onCheckedChange={() => toggle.mutate(c)}
                />
              </div>
              {c.enabled ? (
                <ContentForm
                  value={{ ...c.content, ...secret }}
                  fields={config.fields}
                  history={{ table: "challenges", id: c.id }}
                  onSave={(next) => save(c, next)}
                />
              ) : null}
            </section>
          );
        })}
      </div>
    </>
  );
}
