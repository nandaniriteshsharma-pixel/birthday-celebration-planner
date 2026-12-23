import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { siteDb } from "@/lib/site-db";
import { SITE_DB_KEY, SITE_DB_URL } from "@/lib/site-config";
import { friendly } from "./data";

export function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="grid min-h-screen place-items-center px-5 py-12">
      <div className="w-full max-w-md">
        <div className="border border-border bg-card p-7 sm:p-9">
          <h1 className="font-display text-4xl font-medium leading-none">{title}</h1>
          {children}
        </div>
        <p className="mt-6 text-center">
          <a
            href="/"
            className="font-display text-xl italic text-muted-foreground hover:text-primary"
          >
            Back to the website
          </a>
        </p>
      </div>
    </div>
  );
}

function Credentials({
  email,
  setEmail,
  fixedEmail = false,
  password,
  setPassword,
  isNew = false,
}: {
  email: string;
  setEmail: (v: string) => void;
  fixedEmail?: boolean;
  password: string;
  setPassword: (v: string) => void;
  isNew?: boolean;
}) {
  return (
    <div className="mt-6 space-y-4">
      <div className="space-y-2">
        <Label htmlFor="admin-email">Email</Label>
        <Input
          id="admin-email"
          type="email"
          autoComplete="username"
          required
          readOnly={fixedEmail}
          className="h-11"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="admin-password">{isNew ? "Choose a password" : "Password"}</Label>
        <Input
          id="admin-password"
          type="password"
          autoComplete={isNew ? "new-password" : "current-password"}
          required
          minLength={isNew ? 8 : undefined}
          className="h-11"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {isNew ? <p className="text-sm text-muted-foreground">At least 8 characters.</p> : null}
      </div>
    </div>
  );
}

const ErrorText = ({ children }: { children: ReactNode }) =>
  children ? (
    <p role="alert" className="mt-4 text-[oklch(0.78_0.12_35)]">
      {children}
    </p>
  ) : null;

export function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error: err } = await siteDb().auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (err)
      setError(
        err.code === "invalid_credentials" ? "That email and password don't match." : friendly(err),
      );
    setBusy(false);
  };

  return (
    <Card title="Sign in">
      <p className="mt-3 text-muted-foreground">For the people who look after this website.</p>
      <form onSubmit={submit}>
        <Credentials {...{ email, setEmail, password, setPassword }} />
        <ErrorText>{error}</ErrorText>
        <Button type="submit" size="lg" disabled={busy} className="mt-6 w-full">
          {busy ? "Signing in…" : "Sign in"}
        </Button>
        <p className="mt-5 text-sm text-muted-foreground">
          Forgot your password? Another editor can send you a new password link from Settings.
        </p>
      </form>
    </Card>
  );
}

async function invite(body: Record<string, string>) {
  let res: Response;
  try {
    res = await fetch(`${SITE_DB_URL}/functions/v1/editor-invite`, {
      method: "POST",
      headers: { apikey: SITE_DB_KEY, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch (e) {
    throw new Error(friendly(e));
  }
  const reply = (await res.json().catch(() => ({}))) as {
    error?: string;
    kind?: "new" | "reset";
    email?: string | null;
  };
  if (!res.ok) throw new Error(reply.error ?? "Something went wrong. Please try again.");
  return reply;
}

/** Opened from a one-time link: creates an editor account or sets a new password. */
export function AcceptInvite({ code, onClose }: { code: string; onClose: () => void }) {
  const [info, setInfo] = useState<{ kind: "new" | "reset" } | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dead, setDead] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    invite({ action: "check", code }).then(
      (r) => {
        if (!active) return;
        setInfo({ kind: r.kind ?? "new" });
        if (r.email) setEmail(r.email);
      },
      (e: Error) => active && setDead(e.message),
    );
    return () => {
      active = false;
    };
  }, [code]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await invite({ action: "accept", code, email: email.trim(), password });
      const { error: err } = await siteDb().auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      if (err) throw new Error("Your account is ready. Sign in with it now.");
      onClose();
    } catch (err) {
      setError(friendly(err));
    }
    setBusy(false);
  };

  if (dead)
    return (
      <Card title="This link won't open">
        <p className="mt-4">{dead}</p>
        <Button variant="outline" className="mt-6" onClick={onClose}>
          Go to sign in
        </Button>
      </Card>
    );
  if (!info) return <Card title="Checking your link…">{null}</Card>;
  return (
    <Card title={info.kind === "new" ? "Welcome in" : "New password"}>
      <p className="mt-3 text-muted-foreground">
        {info.kind === "new"
          ? "You've been invited to look after this website. Choose how you'll sign in."
          : "Choose a new password for your account."}
      </p>
      <form onSubmit={submit}>
        <Credentials
          {...{ email, setEmail, password, setPassword }}
          isNew
          fixedEmail={info.kind === "reset"}
        />
        <ErrorText>{error}</ErrorText>
        <Button type="submit" size="lg" disabled={busy} className="mt-6 w-full">
          {busy ? "One moment…" : info.kind === "new" ? "Create my account" : "Save password"}
        </Button>
      </form>
    </Card>
  );
}
