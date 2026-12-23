import { ArrowDown, ArrowUp, ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { closestShape, type Content } from "@/lib/site";
import { cn } from "@/lib/utils";
import type { Collection } from "./collections";
import { db, useChange, useMedia, useRows, type Row } from "./data";
import { Fields, problemWith } from "./fields";
import { Thumb, UploadButton } from "./media-picker";
import { Confirm, Empty, LoadError, Loading, PageTitle } from "./ui";
import { lengthLabel } from "./uploads";

function ItemEditor({
  collection,
  row,
  onClose,
}: {
  collection: Collection;
  row: Row | null;
  onClose: () => void;
}) {
  const { table, fields, defaults, singular } = collection;
  const [value, setValue] = useState<Content>(() =>
    Object.fromEntries(fields.map((f) => [f.name, (row ?? defaults)[f.name] ?? null])),
  );
  const [live, setLive] = useState(row ? row["status"] === "published" : true);
  const [error, setError] = useState<string | null>(null);

  const save = useChange(
    async () => {
      const item = {
        ...Object.fromEntries(
          Object.entries(value).map(([k, v]) => [k, typeof v === "string" ? v.trim() : v]),
        ),
        status: live ? "published" : "draft",
      };
      if (row) await db.update(table, row.id, item);
      else await db.insert(table, { ...item, sort_order: await db.nextOrder(table) });
      onClose();
    },
    live ? "Saved. It's on the website." : "Saved as a draft.",
  );

  return (
    <Dialog open onOpenChange={(o) => (o ? null : onClose())}>
      <DialogContent
        className="flex max-h-[92dvh] max-w-[min(96vw,40rem)] flex-col gap-0 p-0"
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader className="border-b border-border p-5 pr-12 text-left sm:px-6">
          <DialogTitle className="font-display text-3xl font-medium">
            {row ? `Edit ${singular}` : `New ${singular}`}
          </DialogTitle>
          <DialogDescription className="sr-only">{collection.intro}</DialogDescription>
        </DialogHeader>
        <form
          className="flex min-h-0 flex-1 flex-col"
          onSubmit={(e) => {
            e.preventDefault();
            const problem = problemWith(fields, value);
            setError(problem);
            if (!problem) save.mutate(undefined);
          }}
        >
          <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:px-6">
            <Fields
              fields={fields}
              value={value}
              onChange={setValue}
              onMedia={(asset) => {
                // Fill in what the file already tells us.
                if (asset?.kind === "image" && asset.width && asset.height) {
                  const aspect = closestShape(asset.width, asset.height);
                  setValue((v) => ("aspect" in v ? { ...v, aspect } : v));
                } else if (asset?.kind === "audio" && asset.duration_seconds) {
                  const length_label = lengthLabel(asset.duration_seconds);
                  setValue((v) => ({ ...v, length_label }));
                }
              }}
            />
          </div>
          <div className="border-t border-border bg-card p-4 sm:px-6">
            {error ? (
              <p role="alert" className="mb-3 text-[oklch(0.78_0.12_35)]">
                {error}
              </p>
            ) : null}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex cursor-pointer items-center gap-3">
                <Switch checked={live} onCheckedChange={setLive} />
                {live ? "Show on the website" : "Keep as a draft"}
              </label>
              <div className="flex gap-2">
                <Button type="button" variant="ghost" onClick={onClose}>
                  Cancel
                </Button>
                <Button type="submit" disabled={save.isPending}>
                  {save.isPending ? "Saving…" : "Save"}
                </Button>
              </div>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function CollectionPage({ collection }: { collection: Collection }) {
  const { table, plural, singular } = collection;
  const { data, isPending, error, refetch } = useRows(table);
  const media = useMedia();
  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [deleting, setDeleting] = useState<string[] | null>(null);

  const setLive = useChange(async ({ ids, live }: { ids: string[]; live: boolean }) => {
    await db.updateMany(table, ids, { status: live ? "published" : "draft" });
    setSelected([]);
  });
  const remove = useChange(async (ids: string[]) => {
    await db.remove(table, ids);
    setSelected([]);
  }, "Deleted");
  const move = useChange(async (ids: string[]) => db.reorder(table, ids));

  const rows = data ?? [];
  const drafts = rows.filter((r) => r["status"] !== "published").length;
  const shift = (index: number, by: number) => {
    const ids = rows.map((r) => r.id);
    const [id] = ids.splice(index, 1);
    if (id) ids.splice(index + by, 0, id);
    move.mutate(ids);
  };

  return (
    <>
      <PageTitle
        title={collection.title}
        actions={
          <>
            {collection.bulk ? (
              <UploadButton
                kind={collection.bulk.kind}
                multiple
                label={collection.bulk.label}
                onDone={async (assets) => {
                  const start = await db.nextOrder(table);
                  await db.insert(
                    table,
                    assets.map((a, i) => ({
                      media_id: a.id,
                      aspect: closestShape(a.width ?? 1, a.height ?? 1),
                      status: "draft",
                      sort_order: start + i,
                    })),
                  );
                  toast.success(
                    assets.length === 1
                      ? "Photograph added as a draft. Give it a caption, then switch it on."
                      : `${assets.length} photographs added as drafts. Add captions, then switch them on.`,
                  );
                }}
              />
            ) : (
              <Button onClick={() => setEditing("new")}>
                <Plus /> New {singular}
              </Button>
            )}
            <Button variant="outline" asChild>
              <a href={collection.viewPath} target="_blank" rel="noreferrer">
                <ExternalLink /> View page
              </a>
            </Button>
          </>
        }
      >
        {collection.intro}
      </PageTitle>

      {isPending ? (
        <Loading />
      ) : error ? (
        <LoadError error={error} retry={() => void refetch()} />
      ) : rows.length === 0 ? (
        <Empty title={`No ${plural} yet`}>
          The section stays hidden on the website until you add one.
        </Empty>
      ) : (
        <>
          <div className="mb-3 flex min-h-9 flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
            <label className="flex cursor-pointer items-center gap-2.5 pl-3">
              <Checkbox
                checked={
                  selected.length === rows.length ? true : selected.length ? "indeterminate" : false
                }
                onCheckedChange={(on) => setSelected(on === true ? rows.map((r) => r.id) : [])}
              />
              {selected.length ? `${selected.length} selected` : "Select all"}
            </label>
            {selected.length ? (
              <span className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setLive.mutate({ ids: selected, live: true })}
                >
                  Show
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setLive.mutate({ ids: selected, live: false })}
                >
                  Hide
                </Button>
                <Button size="sm" variant="outline" onClick={() => setDeleting(selected)}>
                  Delete
                </Button>
              </span>
            ) : (
              <span className="ml-auto">
                {rows.length - drafts} on the website{drafts ? ` · ${drafts} hidden` : ""}
              </span>
            )}
          </div>
          <ul className="divide-y divide-border border border-border bg-card">
            {rows.map((row, i) => {
              const live = row["status"] === "published";
              const title = collection.primary(row);
              const missing = collection.missing?.(row);
              return (
                <li
                  key={row.id}
                  className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 p-3 sm:grid-cols-[auto_minmax(0,1fr)_auto_auto] sm:gap-x-4 sm:pr-5"
                >
                  <Checkbox
                    aria-label={`Select ${title}`}
                    checked={selected.includes(row.id)}
                    onCheckedChange={(on) =>
                      setSelected((prev) =>
                        on === true ? [...prev, row.id] : prev.filter((id) => id !== row.id),
                      )
                    }
                  />
                  <button
                    type="button"
                    onClick={() => setEditing(row)}
                    className="flex min-w-0 items-center gap-3 text-left outline-hidden focus-visible:ring-2 focus-visible:ring-ring sm:gap-4"
                  >
                    {collection.mediaField ? (
                      <Thumb
                        asset={media.data?.find((m) => m.id === row[collection.mediaField ?? ""])}
                        className={cn("size-14 sm:size-16", !live && "opacity-50")}
                      />
                    ) : null}
                    <span className="min-w-0">
                      <span
                        className={cn(
                          "line-clamp-2 font-display text-xl leading-tight",
                          !live && "text-muted-foreground",
                        )}
                      >
                        {title}
                      </span>
                      {collection.secondary(row) ? (
                        <span className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">
                          {collection.secondary(row)}
                        </span>
                      ) : null}
                      {missing ? (
                        <span className="mt-0.5 block text-sm text-primary">{missing}</span>
                      ) : null}
                    </span>
                  </button>
                  <Switch
                    checked={live}
                    aria-label={`Show ${title} on the website`}
                    onCheckedChange={(on) => setLive.mutate({ ids: [row.id], live: on })}
                    className="sm:order-last"
                  />
                  <span className="col-span-3 flex justify-end sm:col-span-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Move ${title} up`}
                      disabled={i === 0 || move.isPending}
                      onClick={() => shift(i, -1)}
                    >
                      <ArrowUp />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Move ${title} down`}
                      disabled={i === rows.length - 1 || move.isPending}
                      onClick={() => shift(i, 1)}
                    >
                      <ArrowDown />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Edit ${title}`}
                      onClick={() => setEditing(row)}
                    >
                      <Pencil />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Delete ${title}`}
                      onClick={() => setDeleting([row.id])}
                    >
                      <Trash2 />
                    </Button>
                  </span>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {editing ? (
        <ItemEditor
          collection={collection}
          row={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
        />
      ) : null}
      <Confirm
        open={deleting !== null}
        title={
          deleting && deleting.length > 1
            ? `Delete ${deleting.length} ${plural}?`
            : `Delete this ${singular}?`
        }
        action="Delete"
        onConfirm={() => deleting && remove.mutate(deleting)}
        onClose={() => setDeleting(null)}
      >
        {collection.mediaField
          ? "This can't be undone. The file itself stays in your library."
          : "This can't be undone. To take it off the website for now, switch it off instead."}
      </Confirm>
    </>
  );
}
