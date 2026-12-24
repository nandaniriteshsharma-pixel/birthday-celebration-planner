import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { siteDb } from "@/lib/site-db";
import type { Content } from "@/lib/site";
import { ContentForm } from "./content-form";
import { db, useChange, useRows, type ChallengeRow } from "./data";
import { surprises } from "./surprise-fields";
import { LoadError, Loading, PageTitle } from "./ui";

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
