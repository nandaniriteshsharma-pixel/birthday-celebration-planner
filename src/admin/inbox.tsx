import { useQuery } from "@tanstack/react-query";
import { Check, Trash2, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { closestShape } from "@/lib/site";
import { siteDb } from "@/lib/site-db";
import { cn } from "@/lib/utils";
import { when } from "./content-form";
import { db, useChange, useRows, type Submission } from "./data";
import { Confirm, Empty, LoadError, Loading, PageTitle } from "./ui";
import { uploadFile } from "./uploads";

function SentPhoto({ path }: { path: string }) {
  const { data } = useQuery({
    queryKey: ["submission-photo", path],
    staleTime: 30 * 60_000,
    queryFn: async () => {
      const { data: signed, error } = await siteDb()
        .storage.from("submissions")
        .createSignedUrl(path, 3600);
      if (error) throw error;
      return signed.signedUrl;
    },
  });
  return data ? (
    <a href={data} target="_blank" rel="noreferrer" className="shrink-0">
      <img src={data} alt="Sent with this note" className="size-28 object-cover" />
    </a>
  ) : (
    <span className="size-28 shrink-0 bg-secondary" />
  );
}

async function removePhoto(path: string | null) {
  if (!path) return;
  const { error } = await siteDb().storage.from("submissions").remove([path]);
  if (error) console.error("photo cleanup failed", error);
}

async function approve(s: Submission) {
  // Claim it first so two editors can't publish the same note twice.
  const { data, error } = await siteDb()
    .from("submissions")
    .update({ status: "approved", reviewed_at: new Date().toISOString() })
    .eq("id", s.id)
    .neq("status", "approved")
    .select("id");
  if (error) throw error;
  if (!data.length) throw new Error("This one has already been approved.");
  try {
    if (s.photo_path) {
      const { data: blob, error: failed } = await siteDb()
        .storage.from("submissions")
        .download(s.photo_path);
      if (failed) throw failed;
      const asset = await uploadFile(
        new File([blob], `From ${s.author_name}.jpg`, { type: blob.type || "image/jpeg" }),
        "image",
      );
      await db.insert("guestbook_photos", {
        media_id: asset.id,
        caption: `from ${s.author_name}`,
        aspect: closestShape(asset.width ?? 1, asset.height ?? 1),
        source: "visitor",
        status: "published",
        sort_order: await db.nextOrder("guestbook_photos"),
      });
    }
    if (s.kind === "wish")
      await db.insert("wishes", {
        author_name: s.author_name,
        body: s.message,
        source: "visitor",
        status: "published",
        sort_order: await db.nextOrder("wishes"),
      });
    else
      await db.insert("guestbook_entries", {
        author_name: s.author_name,
        relation: s.relation,
        message: s.message,
        source: "visitor",
        status: "published",
        sort_order: await db.nextOrder("guestbook_entries"),
      });
  } catch (e) {
    await db.update("submissions", s.id, { status: s.status, reviewed_at: null });
    throw e;
  }
}

const tabs = [
  { key: "pending", label: "Waiting" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Declined" },
] as const;

export function Inbox() {
  const { data, isPending, error, refetch } = useRows<Submission>("submissions", "created_at");
  const [tab, setTab] = useState<Submission["status"]>("pending");
  const [deleting, setDeleting] = useState<Submission | null>(null);
  const accept = useChange(approve, "Approved. It's on the website.");
  const decline = useChange(
    async (s: Submission) =>
      db.update("submissions", s.id, {
        status: "rejected",
        reviewed_at: new Date().toISOString(),
      }),
    "Declined. It won't be shown.",
  );
  const remove = useChange(async (s: Submission) => {
    await db.remove("submissions", [s.id]);
    await removePhoto(s.photo_path);
  }, "Deleted");
  const busy = accept.isPending || decline.isPending || remove.isPending;
  const list = (data ?? []).filter((s) => s.status === tab);

  return (
    <>
      <PageTitle title="Inbox">
        Notes and wishes sent from the Guestbook page. Nothing appears on the website until you
        approve it.
      </PageTitle>
      <div className="mb-6 flex gap-6 border-b border-border">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            aria-pressed={tab === t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              "-mb-px border-b-2 pb-2 font-display text-xl italic transition-colors",
              tab === t.key
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label} ({(data ?? []).filter((s) => s.status === t.key).length})
          </button>
        ))}
      </div>
      {isPending ? (
        <Loading />
      ) : error ? (
        <LoadError error={error} retry={() => void refetch()} />
      ) : list.length === 0 ? (
        <Empty title={tab === "pending" ? "All caught up" : "Nothing here"}>
          {tab === "pending" ? "Share the Guestbook page so people can write something." : null}
        </Empty>
      ) : (
        <ul className="space-y-4">
          {list.map((s) => (
            <li key={s.id} className="border border-border bg-card p-5">
              <div className="flex flex-col gap-4 sm:flex-row">
                {s.photo_path ? <SentPhoto path={s.photo_path} /> : null}
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-muted-foreground">
                    {s.kind === "wish" ? "Wish" : "Guestbook note"} · {when(s.created_at)}
                  </p>
                  <p className="mt-1 font-display text-2xl leading-tight">
                    {s.author_name}
                    {s.relation ? (
                      <span className="italic text-primary"> · {s.relation}</span>
                    ) : null}
                  </p>
                  <p className="mt-2 whitespace-pre-line [overflow-wrap:anywhere]">{s.message}</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {s.status !== "approved" ? (
                  <Button size="sm" disabled={busy} onClick={() => accept.mutate(s)}>
                    <Check /> Approve
                  </Button>
                ) : null}
                {s.status === "pending" ? (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy}
                    onClick={() => decline.mutate(s)}
                  >
                    <X /> Decline
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy}
                    onClick={() => setDeleting(s)}
                  >
                    <Trash2 /> Delete
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      <Confirm
        open={deleting !== null}
        title="Delete this message?"
        action="Delete"
        onConfirm={() => deleting && remove.mutate(deleting)}
        onClose={() => setDeleting(null)}
      >
        {deleting?.status === "approved"
          ? "Only the inbox copy goes. What's on the website stays; remove that under Guestbook notes or Wishes."
          : "This can't be undone."}
      </Confirm>
    </>
  );
}
