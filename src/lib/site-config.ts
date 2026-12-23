// The website's own Supabase project. Both values are public by design: the publishable key
// only allows what the database's row rules allow. Never put a secret key here.
// Set VITE_SITE_DB_URL / VITE_SITE_DB_KEY to point a build at another project.
const env = import.meta.env as Record<string, string | undefined>;

export const SITE_DB_URL = (
  env["VITE_SITE_DB_URL"] || "https://isyamdelscdkskbtjyxq.supabase.co"
).replace(/\/+$/, "");

export const SITE_DB_KEY =
  env["VITE_SITE_DB_KEY"] || "sb_publishable_AAvI7YpCnLDtRcsXBAPOKQ_Z88XmQFg";
