import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Pencil } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { siteDb } from "@/lib/site-db";
import { useChange } from "./data";
import { LoadError, Loading, PageTitle } from "./ui";

type Person = { name: string; relation: string; is_star: boolean; uses: number };
type Place = { place: string; uses: number };

async function rename(from: string, to: string): Promise<number> {
  const { data, error } = await siteDb().rpc("rename_name", { _from: from, _to: to });
  if (error) throw error;
  return data as number;
}

function useNames() {
  return useQuery({
    queryKey: ["admin", "names"],
    queryFn: async () => {
      const { data, error } = await siteDb().rpc("list_names");
      if (error) throw error;
      return data as Person[];
    },
  });
}

function usePlaces(name: string) {
  return useQuery({
    queryKey: ["admin", "name-places", name],
    enabled: name !== "",
    queryFn: async () => {
      const { data, error } = await siteDb().rpc("find_name", { _name: name });
      if (error) throw error;
      return data as Place[];
    },
  });
}

export const times = (n: number) => (n === 1 ? "once" : n === 2 ? "twice" : `${n} times`);

/** Shows where a name is written, then changes all of it in one go. */
function RenameDialog({
  name,
  people,
  onClose,
}: {
  name: string;
  people: Person[];
  onClose: () => void;
}) {
  const [next, setNext] = useState("");
  const places = usePlaces(name);
  const to = next.trim();
  const existing = usePlaces(to === name ? "" : to);
  // Saving waits for this check, so a merge is never a surprise.
  const checking = to !== "" && to !== name && existing.isPending;
  const taken =
    to !== name && (people.some((p) => p.name === to) || Boolean(existing.data?.length));
  const total = places.data?.reduce((sum, p) => sum + p.uses, 0) ?? 0;

  const undo = useChange(async () => rename(to, name), `Back to ${name}`);
  const save = useChange(async () => {
    const changed = await rename(name, to);
    toast.success(
      `${name} is now ${to}. Updated in ${changed} ${changed === 1 ? "place" : "places"}.`,
      {
        duration: 10_000,
        // Once two names have merged there is no telling them apart again.
        ...(taken ? {} : { action: { label: "Undo", onClick: () => undo.mutate(undefined) } }),
      },
    );
    onClose();
  });

  return (
    <Dialog open onOpenChange={(o) => (o ? null : onClose())}>
      <DialogContent className="max-h-[92dvh] max-w-[min(94vw,32rem)] overflow-y-auto">
        <DialogHeader className="pr-6 text-left">
          <DialogTitle className="font-display text-3xl font-medium [overflow-wrap:anywhere]">
            Change “{name}”
          </DialogTitle>
          <DialogDescription>
            {places.isPending
              ? "Looking for it…"
              : total
                ? `It's written ${times(total)}.${total > 1 ? " They all change together." : ""}`
                : "It isn't written anywhere on the site. Check the spelling and capital letters."}
          </DialogDescription>
        </DialogHeader>
        {places.data?.length ? (
          <ul className="flex flex-wrap gap-2" aria-label="Where it's written">
            {places.data.map((p) => (
              <li key={p.place} className="border border-border px-2.5 py-1 text-sm">
                {p.place} <span className="text-primary">{p.uses}</span>
              </li>
            ))}
          </ul>
        ) : null}
        {places.error ? <p role="alert">Couldn&apos;t check where it&apos;s used.</p> : null}
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (to && to !== name && total && !checking) save.mutate(undefined);
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="new-name">New name</Label>
            <Input
              id="new-name"
              autoFocus
              autoComplete="off"
              maxLength={60}
              className="h-11"
              value={next}
              disabled={!total}
              onChange={(e) => setNext(e.target.value)}
            />
            {taken ? (
              <p className="text-sm text-primary">
                “{to}” is already on the site. The two will become one and can&apos;t be separated
                again.
              </p>
            ) : null}
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!to || to === name || !total || checking || save.isPending}
            >
              {save.isPending ? "Changing…" : "Change everywhere"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function Names() {
  const { data, isPending, error, refetch } = useNames();
  const [editing, setEditing] = useState<string | null>(null);
  const [other, setOther] = useState("");

  if (isPending) return <Loading />;
  if (error) return <LoadError error={error} retry={() => void refetch()} />;
  const star = data.find((p) => p.is_star);
  const others = data.filter((p) => !p.is_star);

  return (
    <>
      <PageTitle title="Names">
        Change a name once and it changes everywhere: headings, letters, captions, the cake and the
        quiz.
      </PageTitle>

      {star ? (
        <section className="mb-10 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 border border-border bg-card p-5 sm:p-7">
          <div className="min-w-0">
            <p className="text-muted-foreground">The birthday person</p>
            <p className="mt-1 font-display text-6xl italic leading-none text-primary [overflow-wrap:anywhere] sm:text-7xl">
              {star.name}
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              Written {times(star.uses)}. The initial on the wax seals follows it.
            </p>
          </div>
          <Button onClick={() => setEditing(star.name)}>
            <Pencil /> Change
          </Button>
        </section>
      ) : null}

      <h2 className="mb-3 font-display text-2xl italic text-primary">Everyone else</h2>
      <ul className="divide-y divide-border border border-border bg-card">
        {others.map((p) => (
          <li key={p.name}>
            <button
              type="button"
              aria-label={`Change ${p.name}`}
              onClick={() => setEditing(p.name)}
              className="flex w-full items-center gap-4 px-4 py-3 text-left transition-colors hover:bg-accent sm:px-5"
            >
              <span className="min-w-0 flex-1">
                <span className="block font-display text-2xl leading-tight [overflow-wrap:anywhere]">
                  {p.name}
                </span>
                {p.relation ? (
                  <span className="block text-sm text-muted-foreground">{p.relation}</span>
                ) : null}
              </span>
              <span className="text-sm text-muted-foreground">{times(p.uses)}</span>
              <Pencil className="size-4 shrink-0 text-primary" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>

      <form
        className="mt-10 max-w-xl"
        onSubmit={(e) => {
          e.preventDefault();
          if (other.trim()) setEditing(other.trim());
        }}
      >
        <h2 className="font-display text-2xl italic text-primary">Any other word</h2>
        <p className="mb-3 mt-1 text-muted-foreground">
          For a nickname inside a caption, or to turn “him” into “her”. Capital letters count, so do
          “Him” and “him” separately.
        </p>
        <div className="flex gap-2">
          <Input
            aria-label="Word to change"
            className="h-10"
            maxLength={60}
            value={other}
            onChange={(e) => setOther(e.target.value)}
          />
          <Button type="submit" variant="outline" className="h-10" disabled={!other.trim()}>
            Find it <ArrowRight />
          </Button>
        </div>
      </form>

      {editing ? (
        <RenameDialog
          key={editing}
          name={editing}
          people={data}
          onClose={() => {
            setEditing(null);
            setOther("");
          }}
        />
      ) : null}
    </>
  );
}
