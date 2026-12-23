import { useCallback, useEffect, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { siteDb } from "@/lib/site-db";

export type AdminAuthState =
  | { status: "loading" }
  | { status: "signed-out" }
  | { status: "offline" }
  | { status: "not-admin"; email: string | null }
  | { status: "admin"; user: User };

async function resolveAdmin(session: Session | null): Promise<AdminAuthState> {
  if (!session) return { status: "signed-out" };
  const { data, error } = await siteDb()
    .from("user_roles")
    .select("role")
    .eq("user_id", session.user.id)
    .eq("role", "admin")
    .maybeSingle();
  if (error) return { status: "offline" };
  if (!data) return { status: "not-admin", email: session.user.email ?? null };
  return { status: "admin", user: session.user };
}

export function useAdminAuth() {
  const [state, setState] = useState<AdminAuthState>({ status: "loading" });

  const refresh = useCallback(async () => {
    const { data } = await siteDb().auth.getSession();
    setState(await resolveAdmin(data.session));
  }, []);

  useEffect(() => {
    void refresh();
    const { data } = siteDb().auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") setState({ status: "signed-out" });
      // Queries must wait until this callback has returned, or the client locks up.
      else if (event === "SIGNED_IN")
        setTimeout(() => void resolveAdmin(session).then(setState), 0);
    });
    return () => data.subscription.unsubscribe();
  }, [refresh]);

  const signOut = useCallback(async () => {
    await siteDb().auth.signOut({ scope: "local" });
    setState({ status: "signed-out" });
  }, []);

  return { state, refresh, signOut };
}
