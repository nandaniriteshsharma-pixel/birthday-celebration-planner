import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { SITE_DB_KEY, SITE_DB_URL } from "./site-config";

let client: SupabaseClient | undefined;

/** Supabase client for the dashboard. Browser only: it keeps the editor's sign-in. */
export function siteDb(): SupabaseClient {
  client ??= createClient(SITE_DB_URL, SITE_DB_KEY, {
    auth: { storageKey: "little-world-editor", persistSession: true, autoRefreshToken: true },
  });
  return client;
}
