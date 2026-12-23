// Turns a one-time invite link into an editor account (or a new password for an existing editor).
// Deployed to Supabase with verify_jwt = false: callers have no account yet. The invite code is the check.
declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (req: Request) => Response | Promise<Response>): void;
};

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const reply = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });

function serviceHeaders(): Record<string, string> {
  const named = Deno.env.get("SUPABASE_SECRET_KEYS");
  const secret = named ? (JSON.parse(named) as Record<string, string>)["default"] : undefined;
  if (secret) return { apikey: secret, "Content-Type": "application/json" };
  const legacy = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  return { apikey: legacy, Authorization: `Bearer ${legacy}`, "Content-Type": "application/json" };
}

async function call(
  path: string,
  method: string,
  body: unknown,
  extra: Record<string, string> = {},
) {
  const res = await fetch(`${Deno.env.get("SUPABASE_URL")}${path}`, {
    method,
    headers: { ...serviceHeaders(), ...extra },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  return { ok: res.ok, status: res.status, data };
}

async function sha256(value: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const EXPIRED = "This link has already been used or has expired. Ask an editor for a new one.";

async function handle(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply(405, { error: "Use POST" });

  const input = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const code = typeof input?.["code"] === "string" ? input["code"] : "";
  if (!/^[0-9a-f]{48}$/.test(code)) return reply(400, { error: EXPIRED });
  const hash = await sha256(code);

  if (input?.["action"] === "check") {
    const peek = await call("/rest/v1/rpc/peek_editor_invite", "POST", { _hash: hash });
    if (!peek.ok) {
      console.error("peek failed", peek.status, peek.data);
      return reply(500, { error: "Could not check this link. Please try again." });
    }
    const row = (peek.data as { target_user_id: string | null; email: string | null }[])[0];
    if (!row) return reply(400, { error: EXPIRED });
    return reply(200, { kind: row.target_user_id ? "reset" : "new", email: row.email });
  }

  const email = typeof input?.["email"] === "string" ? input["email"].trim().toLowerCase() : "";
  const password = typeof input?.["password"] === "string" ? input["password"] : "";
  if (password.length < 8 || password.length > 72)
    return reply(400, { error: "Choose a password with 8 to 72 characters." });

  const claim = await call("/rest/v1/rpc/claim_editor_invite", "POST", { _hash: hash });
  if (!claim.ok) {
    console.error("claim failed", claim.status, claim.data);
    return reply(500, { error: "Could not use this link. Please try again." });
  }
  const invite = (claim.data as { id: string; target_user_id: string | null }[])[0];
  if (!invite) return reply(400, { error: EXPIRED });
  const release = () =>
    call(`/rest/v1/editor_invites?id=eq.${invite.id}`, "PATCH", { used_at: null });

  if (invite.target_user_id) {
    const res = await call(`/auth/v1/admin/users/${invite.target_user_id}`, "PUT", { password });
    if (!res.ok) {
      await release();
      console.error("password change failed", res.status, res.data);
      return reply(400, { error: "That password was not accepted. Try a longer one." });
    }
    return reply(200, { email: (res.data as { email?: string }).email ?? null });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    await release();
    return reply(400, { error: "Enter a valid email address." });
  }
  const made = await call("/auth/v1/admin/users", "POST", { email, password, email_confirm: true });
  if (!made.ok) {
    await release();
    const codeName = (made.data as { error_code?: string } | null)?.error_code;
    if (codeName === "email_exists")
      return reply(409, {
        error:
          "That email already has an account. Sign in instead, or ask an editor for a new password link.",
      });
    console.error("create user failed", made.status, made.data);
    return reply(400, { error: "That email or password was not accepted. Try a longer password." });
  }
  const userId = (made.data as { id: string }).id;
  const role = await call("/rest/v1/user_roles", "POST", { user_id: userId, role: "admin" });
  if (!role.ok) {
    console.error("role failed", role.status, role.data);
    await call(`/auth/v1/admin/users/${userId}`, "DELETE", {});
    await release();
    return reply(500, { error: "Could not finish setting up the account. Please try again." });
  }
  return reply(200, { email });
}

Deno.serve(async (req) => {
  try {
    return await handle(req);
  } catch (error) {
    console.error(error);
    return reply(500, { error: "Something went wrong. Please try again." });
  }
});
