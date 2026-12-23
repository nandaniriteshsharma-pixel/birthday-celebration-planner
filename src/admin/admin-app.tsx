import { Link } from "@tanstack/react-router";
import { LogOut, Menu } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Toaster } from "@/components/ui/sonner";
import { siteDb } from "@/lib/site-db";
import { cn } from "@/lib/utils";
import { CollectionPage } from "./collection-page";
import { collections } from "./collections";
import { useRows, type Submission } from "./data";
import { Inbox } from "./inbox";
import { Library } from "./library";
import { Overview } from "./overview";
import { PagesEditor } from "./pages-editor";
import { Settings } from "./settings";
import { AcceptInvite, Card, SignIn } from "./sign-in";
import { Surprises } from "./surprises";
import type { Tab } from "./tabs";
import { useAdminAuth } from "./use-admin-auth";

const nav: { heading: string; links: { tab: Tab; label: string }[] }[] = [
  {
    heading: "Today",
    links: [
      { tab: "overview", label: "Overview" },
      { tab: "inbox", label: "Inbox" },
    ],
  },
  {
    heading: "Add and edit",
    links: [
      { tab: "memories", label: "Memories" },
      { tab: "guestbook_entries", label: "Guestbook notes" },
      { tab: "guestbook_photos", label: "Guestbook photos" },
      { tab: "letters", label: "Letters" },
      { tab: "wishes", label: "Wishes" },
      { tab: "audio_messages", label: "Voice notes" },
      { tab: "videos", label: "Films" },
    ],
  },
  {
    heading: "The website",
    links: [
      { tab: "pages", label: "Page text" },
      { tab: "surprises", label: "Surprises" },
      { tab: "library", label: "Library" },
      { tab: "settings", label: "Settings" },
    ],
  },
];

function Nav({ tab, onPick }: { tab: Tab; onPick?: () => void }) {
  const inbox = useRows<Submission>("submissions", "created_at");
  const waiting = inbox.data?.filter((s) => s.status === "pending").length ?? 0;
  return (
    <nav aria-label="Dashboard" className="space-y-7">
      {nav.map((group) => (
        <div key={group.heading}>
          <p className="mb-1.5 px-3 text-sm italic text-muted-foreground">{group.heading}</p>
          {group.links.map((l) => (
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

function Screen({ tab, me }: { tab: Tab; me: string }) {
  switch (tab) {
    case "overview":
      return <Overview />;
    case "inbox":
      return <Inbox />;
    case "pages":
      return <PagesEditor />;
    case "surprises":
      return <Surprises />;
    case "library":
      return <Library />;
    case "settings":
      return <Settings me={me} />;
    default:
      return <CollectionPage key={tab} collection={collections[tab]} />;
  }
}

function readInvite(): string | null {
  return /^#invite=([0-9a-f]{48})$/.exec(window.location.hash)?.[1] ?? null;
}

export function AdminApp({ tab }: { tab: Tab }) {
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
        <Screen tab={tab} me={state.user.id} />
      </main>
      <Toaster
        position="bottom-center"
        theme="dark"
        style={{ fontFamily: "var(--font-body)" }}
        toastOptions={{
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
