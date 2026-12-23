import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { siteDb } from "@/lib/site-db";
import type { Content, Media, PageInfo, PageSlug } from "@/lib/site";

export type Row = Record<string, unknown> & { id: string };
export type MediaAsset = Media & {
  id: string;
  display_name: string;
  original_filename: string | null;
  size_bytes: number | null;
  created_at: string;
};
export type SectionRow = {
  id: string;
  page_id: string;
  section_key: string;
  section_type: string;
  admin_label: string;
  is_visible: boolean;
  sort_order: number;
  content: Content;
};
export type PageRow = PageInfo & { id: string; sort_order: number };
export type ChallengeRow = {
  id: string;
  key: string;
  page_slug: PageSlug | "all";
  admin_label: string;
  enabled: boolean;
  content: Content;
};
export type Submission = {
  id: string;
  kind: "guestbook" | "wish";
  author_name: string;
  relation: string;
  message: string;
  photo_path: string | null;
  status: "pending" | "approved" | "rejected";
  created_at: string;
};
export type CollectionTable =
  | "memories"
  | "guestbook_entries"
  | "guestbook_photos"
  | "letters"
  | "wishes"
  | "audio_messages"
  | "videos";

/** Turns database errors into something an editor can act on. */
export function friendly(error: unknown): string {
  const e = error as { message?: string; code?: string; status?: number } | null;
  const message = e?.message ?? "";
  if (/failed to fetch|network|load failed/i.test(message))
    return "Can't reach the server. Check your connection and try again.";
  if (e?.code === "42501" || /row-level security|jwt|unauthorized/i.test(message))
    return "Your sign-in has expired. Sign out, sign in again and retry.";
  return message || "Something went wrong. Please try again.";
}

function check<T>({ data, error }: { data: T; error: unknown }): T {
  if (error) throw error;
  return data;
}

export function useRows<T = Row>(table: string, order = "sort_order") {
  return useQuery({
    queryKey: ["admin", table],
    queryFn: async () =>
      check(
        await siteDb()
          .from(table)
          .select("*")
          .order(order, { ascending: order !== "created_at" }),
      ) as T[],
  });
}

export const useMedia = () => useRows<MediaAsset>("media_assets", "created_at");

/** Runs a change, then refreshes both the dashboard and the public pages. */
export function useChange<Args>(fn: (args: Args) => Promise<unknown>, done?: string) {
  const queries = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      if (done) toast.success(done);
    },
    onError: (error) => {
      console.error(error);
      toast.error(friendly(error));
    },
    onSettled: async () => {
      await queries.invalidateQueries({ queryKey: ["admin"] });
      void router.invalidate();
    },
  });
}

export const db = {
  async insert(table: string, rows: Record<string, unknown> | Record<string, unknown>[]) {
    return check(await siteDb().from(table).insert(rows).select()) as Row[];
  },
  async update(table: string, id: string | number, patch: Record<string, unknown>) {
    const rows = check(await siteDb().from(table).update(patch).eq("id", id).select("id"));
    // Row rules hide rows instead of failing, so an empty result means nothing was saved.
    if (!rows?.length) throw new Error("That wasn't saved. Sign out, sign in again and retry.");
  },
  async updateMany(table: string, ids: string[], patch: Record<string, unknown>) {
    const rows = check(await siteDb().from(table).update(patch).in("id", ids).select("id"));
    if (!rows?.length) throw new Error("That wasn't saved. Sign out, sign in again and retry.");
  },
  async remove(table: string, ids: string[]) {
    check(await siteDb().from(table).delete().in("id", ids).select("id"));
  },
  async reorder(table: string, ids: string[]) {
    check(await siteDb().rpc("reorder_items", { _table: table, _ids: ids }));
  },
  async nextOrder(table: string) {
    const rows = check(
      await siteDb()
        .from(table)
        .select("sort_order")
        .order("sort_order", { ascending: false })
        .limit(1),
    ) as { sort_order: number }[];
    return (rows[0]?.sort_order ?? -1) + 1;
  },
};
