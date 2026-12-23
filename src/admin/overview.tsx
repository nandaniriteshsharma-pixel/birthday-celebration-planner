import { Link } from "@tanstack/react-router";
import { ArrowRight, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { collections, type Collection } from "./collections";
import { useMedia, useRows, type Submission } from "./data";
import type { Tab } from "./tabs";
import { LoadError, Loading, PageTitle } from "./ui";

const order = [
  "memories",
  "guestbook_entries",
  "guestbook_photos",
  "letters",
  "wishes",
  "audio_messages",
  "videos",
] as const;

export function Overview() {
  const inbox = useRows<Submission>("submissions", "created_at");
  const media = useMedia();
  const lists = {
    memories: useRows("memories"),
    guestbook_entries: useRows("guestbook_entries"),
    guestbook_photos: useRows("guestbook_photos"),
    letters: useRows("letters"),
    wishes: useRows("wishes"),
    audio_messages: useRows("audio_messages"),
    videos: useRows("videos"),
  };
  const failed = Object.values(lists).find((q) => q.error);
  if (failed)
    return (
      <LoadError
        error={failed.error}
        retry={() => Object.values(lists).forEach((q) => void q.refetch())}
      />
    );
  if (Object.values(lists).some((q) => q.isPending) || media.isPending) return <Loading />;

  const waiting = inbox.data?.filter((s) => s.status === "pending").length ?? 0;
  const starter = new Set(
    media.data?.filter((m) => m.storage_path?.startsWith("photos/m-")).map((m) => m.id),
  );
  const starters = [...(lists.memories.data ?? []), ...(lists.guestbook_photos.data ?? [])].filter(
    (r) => starter.has(String(r["media_id"])),
  ).length;

  const todo: { text: string; tab: Tab }[] = [];
  if (waiting)
    todo.push({
      text:
        waiting === 1 ? "1 message is waiting for you" : `${waiting} messages are waiting for you`,
      tab: "inbox",
    });
  if (starters)
    todo.push({
      text:
        starters === 1
          ? "1 starter photograph is still on display"
          : `${starters} starter photographs are still on display`,
      tab: "memories",
    });
  for (const key of ["audio_messages", "videos"] as const) {
    const count = (lists[key].data ?? []).filter(
      (r) => r["status"] === "published" && !r["media_id"],
    ).length;
    if (count)
      todo.push({
        text:
          key === "videos"
            ? `${count} ${count === 1 ? "film has" : "films have"} no video yet`
            : `${count} ${count === 1 ? "voice note has" : "voice notes have"} no recording yet`,
        tab: key,
      });
  }

  return (
    <>
      <PageTitle
        title="Good to see you"
        actions={
          <Button variant="outline" asChild>
            <a href="/" target="_blank" rel="noreferrer">
              <ExternalLink /> Open the website
            </a>
          </Button>
        }
      >
        Anything you save here shows on the website straight away.
      </PageTitle>

      {todo.length ? (
        <section className="mb-10">
          <h2 className="mb-3 font-display text-2xl italic text-primary">Still to do</h2>
          <ul className="divide-y divide-border border border-border bg-card">
            {todo.map((t) => (
              <li key={t.text}>
                <Link
                  to="/admin"
                  search={{ tab: t.tab }}
                  className="flex items-center justify-between gap-4 px-4 py-3.5 transition-colors hover:bg-accent sm:px-5"
                >
                  {t.text}
                  <ArrowRight className="size-4 shrink-0 text-primary" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <h2 className="mb-3 font-display text-2xl italic text-primary">On the website</h2>
      <ul className="grid grid-cols-2 gap-px border border-border bg-border md:grid-cols-3 xl:grid-cols-4">
        {order.map((key) => {
          const c: Collection = collections[key];
          const rows = lists[key].data ?? [];
          const live = rows.filter((r) => r["status"] === "published").length;
          return (
            <li key={key} className="bg-background">
              <Link
                to="/admin"
                search={{ tab: key }}
                className="block h-full p-5 transition-colors hover:bg-card"
              >
                <span className="block font-display text-5xl leading-none text-primary">
                  {live}
                </span>
                <span className="mt-2 block">{c.title}</span>
                {rows.length > live ? (
                  <span className="block text-sm text-muted-foreground">
                    {rows.length - live} hidden
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
        <li className="hidden bg-background xl:block" aria-hidden="true" />
      </ul>
    </>
  );
}
