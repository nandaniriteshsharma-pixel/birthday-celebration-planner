import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Session, User } from "@supabase/supabase-js";

export type AdminAuthState =
  | { status: "loading" }
  | { status: "signed-out" }
  | { status: "not-admin"; email: string | null }
  | { status: "admin"; session: Session; user: User };

async function resolveAdmin(session: Session | null): Promise<AdminAuthState> {
  if (!session) return { status: "signed-out" };
  const { data, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", session.user.id)
    .eq("role", "admin")
    .maybeSingle();
  if (error) return { status: "signed-out" };
  if (!data) return { status: "not-admin", email: session.user.email ?? null };
  return { status: "admin", session, user: session.user };
}

export function useAdminAuth(): { state: AdminAuthState; refresh: () => Promise<void>; signOut: () => Promise<void> } {
  const [state, setState] = useState<AdminAuthState>({ status: "loading" });

  const refresh = async () => {
    const { data } = await supabase.auth.getSession();
    setState(await resolveAdmin(data.session));
  };

  useEffect(() => {
    void refresh();
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      void (async () => {
        if (session) setState(await resolveAdmin(session));
        else setState({ status: "signed-out" });
      })();
    });
    return () => data.subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    setState({ status: "signed-out" });
  };

  return { state, refresh, signOut };
}
