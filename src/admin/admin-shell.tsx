import { useState } from "react";
import { useAdminAuth } from "./use-admin-auth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function SignInCard() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error: err } = await supabase.auth.signInWithPassword({ email, password });
    if (err) setError(err.message);
    else await supabase.auth.getSession(); // triggers onAuthStateChange
    setBusy(false);
  };

  return (
    <div className="grid min-h-screen place-items-center bg-background px-5">
      <form onSubmit={submit} className="w-full max-w-sm border border-border bg-card p-8">
        <p className="text-[0.62rem] uppercase tracking-[0.4em] text-primary">Private · staff only</p>
        <h1 className="mt-3 font-display text-4xl font-medium">Sign in</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The dashboard for A Little World for Harsh. Only editors with an admin account can enter.
        </p>
        <div className="mt-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="admin-email">Email</Label>
            <Input
              id="admin-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="admin-password">Password</Label>
            <Input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        </div>
        {error ? (
          <p role="alert" className="mt-4 text-sm text-red-700">
            {error}
          </p>
        ) : null}
        <Button type="submit" disabled={busy} className="mt-6 w-full">
          {busy ? "Signing in…" : "Sign in"}
        </Button>
      </form>
    </div>
  );
}

function NotAdmin({ email }: { email: string | null }) {
  return (
    <div className="grid min-h-screen place-items-center bg-background px-5">
      <div className="max-w-sm text-center">
        <h1 className="font-display text-3xl font-medium">You&apos;re signed in, but not as an editor</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          {email ? <strong>{email}</strong> : "This account"} doesn&apos;t have permission to open the
          dashboard. Ask the site owner to add your account as an admin.
        </p>
        <Button variant="outline" className="mt-6" onClick={() => void supabase.auth.signOut()}>
          Sign out
        </Button>
      </div>
    </div>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { state, signOut } = useAdminAuth();

  if (state.status === "loading") {
    return <div className="grid min-h-screen place-items-center bg-background text-muted-foreground">Loading…</div>;
  }
  if (state.status !== "admin") {
    return state.status === "not-admin" ? <NotAdmin email={state.email} /> : <SignInCard />;
  }
  return (
    <div className="min-h-screen bg-muted/40">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 md:px-10">
          <p className="font-display text-xl italic">
            A Little World <span className="text-primary">for Harsh</span>
            <span className="ml-3 align-middle text-[0.6rem] uppercase not-italic tracking-[0.35em] text-muted-foreground">
              Dashboard
            </span>
          </p>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-muted-foreground sm:block">{state.user.email}</span>
            <Button variant="outline" size="sm" onClick={() => void signOut()}>
              Sign out
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-5 py-8 md:px-10">{children}</main>
    </div>
  );
}
