import { useQuery } from "@tanstack/react-query";
import { History } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { siteDb } from "@/lib/site-db";
import type { Content } from "@/lib/site";
import { useChange } from "./data";
import { Fields, problemWith, tidy, type Field } from "./fields";
import { Empty, Loading } from "./ui";

type Version = { id: string; snapshot: Content; created_at: string };

export const when = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

function preview(content: Content, fields: Field[]): string {
  return fields
    .map((f) => content[f.name])
    .filter((v): v is string => typeof v === "string" && v.length > 0 && !/^[0-9a-f-]{36}$/.test(v))
    .join(" · ")
    .slice(0, 180);
}

function Versions({
  table,
  id,
  fields,
  onPick,
  onClose,
}: {
  table: string;
  id: string;
  fields: Field[];
  onPick: (content: Content) => void;
  onClose: () => void;
}) {
  const { data, isPending } = useQuery({
    queryKey: ["admin", "content_versions", table, id],
    queryFn: async () => {
      const { data: rows, error } = await siteDb()
        .from("content_versions")
        .select("id,snapshot,created_at")
        .eq("entity_type", table)
        .eq("entity_id", id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return rows as Version[];
    },
  });
  return (
    <Dialog open onOpenChange={(o) => (o ? null : onClose())}>
      <DialogContent className="flex max-h-[85dvh] max-w-[min(94vw,36rem)] flex-col">
        <DialogHeader className="text-left">
          <DialogTitle className="font-display text-3xl font-medium">Earlier versions</DialogTitle>
          <DialogDescription>
            Pick one to load it into the form. Nothing changes on the site until you save.
          </DialogDescription>
        </DialogHeader>
        <div className="min-h-0 overflow-y-auto">
          {isPending ? (
            <Loading />
          ) : !data?.length ? (
            <Empty title="No earlier versions yet">They appear here after your first change.</Empty>
          ) : (
            <ul className="divide-y divide-border border border-border">
              {data.map((v) => (
                <li key={v.id}>
                  <button
                    type="button"
                    className="block w-full p-4 text-left hover:bg-accent"
                    onClick={() => onPick(v.snapshot)}
                  >
                    <span className="block text-sm text-primary">Until {when(v.created_at)}</span>
                    <span className="mt-1 line-clamp-2 text-muted-foreground">
                      {preview(v.snapshot, fields)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Edits one block of text settings, with unsaved-changes tracking and version history. */
export function ContentForm({
  value,
  fields,
  history,
  onSave,
}: {
  value: Content;
  fields: Field[];
  history?: { table: string; id: string };
  onSave: (next: Content) => Promise<unknown>;
}) {
  const [draft, setDraft] = useState<Content | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const current = draft ?? value;
  const save = useChange(async (next: Content) => {
    await onSave(next);
    setDraft(null);
  }, "Saved. The website is up to date.");

  useEffect(() => {
    if (!draft) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [draft]);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const next = tidy(fields, current);
        const problem = problemWith(fields, next);
        if (problem) toast.error(problem);
        else save.mutate(next);
      }}
    >
      <Fields
        fields={fields}
        value={current}
        onChange={(update) => setDraft((d) => update(d ?? value))}
      />
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <Button type="submit" disabled={!draft || save.isPending}>
          {save.isPending ? "Saving…" : "Save"}
        </Button>
        {draft ? (
          <Button type="button" variant="ghost" onClick={() => setDraft(null)}>
            Undo changes
          </Button>
        ) : null}
        {history ? (
          <Button
            type="button"
            variant="ghost"
            className="ml-auto text-muted-foreground"
            onClick={() => setShowHistory(true)}
          >
            <History /> Earlier versions
          </Button>
        ) : null}
      </div>
      {showHistory && history ? (
        <Versions
          {...history}
          fields={fields}
          onClose={() => setShowHistory(false)}
          onPick={(content) => {
            // Only what this form shows, so nothing kept alongside it goes back in time.
            const shown = fields.flatMap((f) =>
              f.name in content ? [[f.name, content[f.name]]] : [],
            );
            setDraft({ ...value, ...Object.fromEntries(shown) });
            setShowHistory(false);
          }}
        />
      ) : null}
    </form>
  );
}
