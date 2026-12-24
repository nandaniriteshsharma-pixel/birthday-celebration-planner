import { Link } from "@tanstack/react-router";
import { LogOut, Menu } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Toaster } from "@/components/ui/sonner";
import { siteDb } from "@/lib/site-db";
import { cn } from "@/lib/utils";
import { useRows, type Submission } from "./data";
import { findScreen, screenGroups } from "./screens";
import { AcceptInvite, Card, SignIn } from "./sign-in";
import { useAdminAuth } from "./use-admin-auth";

function Nav({ tab, onPick }: { tab: string; onPick?: () => void }) {
  const inbox = useRows<Submission>("submissions", "created_at");
  const waiting = inbox.data?.filter((s) => s.status === "pending").length ?? 0;
  return (
    <nav aria-label="Dashboard" className="space-y-7">
      {screenGroups.map((group) => (
        <div key={group.heading}>
          <p className="mb-1.5 px-3 text-sm italic text-muted-foreground">{group.heading}</p>
          {group.screens.map((l) => (
            <Link
              key={l.tab}
              to="/admin"
              search={l.tab === "overview" ? {} : { tab: l.tab }}
              {...(onPick ? { onClick: onPick } : {})}
              aria-current={tab === l.tab ? "page" : undefined}
              className={cn(
                "flex items-center justify-between border-l-2 px-3 py-1.5 text-base transition-colors",
                tab === l.tab
                  ? "border-primary bg-accent/60 text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {l.label}
              {l.tab === "inbox" && waiting ? (
                <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1.5 text-xs font-semibold text-primary-foreground">
                  {waiting}
                </span>
              ) : null}
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
}

function readInvite(): string | null {
  return /^#invite=([0-9a-f]{48})$/.exec(window.location.hash)?.[1] ?? null;
}

export function AdminApp({ tab: requested }: { tab: string | undefined }) {
  const screen = findScreen(requested);
  const { tab } = screen;
  const { state, refresh, signOut } = useAdminAuth();
  const [menu, setMenu] = useState(false);
  const [code, setCode] = useState<string | null>(readInvite);

  if (code)
    return (
      <AcceptInvite
        code={code}
        onClose={() => {
          window.history.replaceState(window.history.state, "", "/admin");
          setCode(null);
          void refresh();
        }}
      />
    );
  if (state.status === "loading") return <Card title="One moment…">{null}</Card>;
  if (state.status === "signed-out") return <SignIn />;
  if (state.status === "offline")
    return (
      <Card title="Can't reach the server">
        <p className="mt-4">Check your connection, then try again.</p>
        <Button className="mt-6" onClick={() => void refresh()}>
          Try again
        </Button>
      </Card>
    );
  if (state.status === "not-admin")
    return (
      <Card title="This account can't edit">
        <p className="mt-4">
          You&apos;re signed in as {state.email ?? "someone"}, but that account isn&apos;t an
          editor. Ask an editor for an invite link.
        </p>
        <Button variant="outline" className="mt-6" onClick={() => void siteDb().auth.signOut()}>
          Sign out
        </Button>
      </Card>
    );

  const account = (
    <div className="border-t border-border pt-4">
      <p className="truncate px-3 text-sm text-muted-foreground">{state.user.email}</p>
      <Button variant="ghost" size="sm" className="mt-1" onClick={() => void signOut()}>
        <LogOut /> Sign out
      </Button>
    </div>
  );
  const brand = (
    <Link to="/admin" search={{}} className="font-display text-2xl italic leading-none">
      The <span className="text-primary">editor&apos;s desk</span>
    </Link>
  );
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-screen flex-col justify-between gap-6 overflow-y-auto border-r border-border bg-card p-5 lg:flex">
        <div className="space-y-8">
          <div className="px-3 pt-2">{brand}</div>
          <Nav tab={tab} />
        </div>
        {account}
      </aside>
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-card px-5 py-3 lg:hidden">
        {brand}
        <Button variant="outline" size="sm" onClick={() => setMenu(true)}>
          <Menu /> Menu
        </Button>
      </header>
      <Sheet open={menu} onOpenChange={setMenu}>
        <SheetContent side="left" className="flex w-72 flex-col gap-6 overflow-y-auto bg-card">
          <SheetTitle className="px-3 font-display text-2xl font-normal italic">Menu</SheetTitle>
          <SheetDescription className="sr-only">Choose what to edit</SheetDescription>
          <Nav tab={tab} onPick={() => setMenu(false)} />
          {account}
        </SheetContent>
      </Sheet>
      <main className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 lg:px-12 lg:py-12">
        {screen.render(state.user)}
      </main>
      <Toaster
        position="bottom-center"
        theme="dark"
        style={{ fontFamily: "var(--font-body)" }}
        toastOptions={{
          actionButtonStyle: { background: "var(--primary)", color: "var(--primary-foreground)" },
          style: {
            fontSize: "1rem",
            background: "var(--accent)",
            color: "var(--foreground)",
            borderColor: "var(--primary)",
            borderRadius: "2px",
          },
        }}
      />
    </div>
  );
}
