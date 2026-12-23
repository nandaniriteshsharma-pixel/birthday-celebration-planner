import { useQuery } from "@tanstack/react-query";
import { Copy, KeyRound, UserPlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { siteDb } from "@/lib/site-db";
import type { Content } from "@/lib/site";
import { ContentForm } from "./content-form";
import { db, useChange, useRows } from "./data";
import type { Field } from "./fields";
import { Confirm, LoadError, Loading, PageTitle } from "./ui";

const siteFields: Field[] = [
  { name: "site_name", label: "Site name", required: true, half: true },
  { name: "site_name_accent", label: "Site name, gold part", half: true },
  { name: "tagline", label: "Line under the name", half: true },
  { name: "footer_title", label: "Footer heading", half: true },
  { name: "footer_text", label: "Footer paragraph", type: "textarea", rows: 2 },
  { name: "footer_bottom", label: "Very last line" },
  { name: "not_found_title", label: "Missing page: heading", half: true },
  { name: "not_found_text", label: "Missing page: text", half: true },
];

function Panel({
  title,
  about,
  children,
}: {
  title: string;
  about?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border border-border bg-card p-5 sm:p-6">
      <h2 className="font-display text-3xl font-medium leading-none">{title}</h2>
      {about ? <p className="mt-2 text-muted-foreground">{about}</p> : null}
      <div className="mt-5">{children}</div>
    </section>
  );
}

type Editor = { user_id: string; email: string; added_at: string };

function Editors({ me }: { me: string }) {
  const [link, setLink] = useState<{ url: string; about: string } | null>(null);
  const [removing, setRemoving] = useState<Editor | null>(null);
  const editors = useQuery({
    queryKey: ["admin", "editors"],
    queryFn: async () => {
      const { data, error } = await siteDb().rpc("list_editors");
      if (error) throw error;
      return data as Editor[];
    },
  });
  const invite = useChange(async (target: Editor | null) => {
    const { data, error } = await siteDb().rpc(
      "create_editor_invite",
      target ? { _target: target.user_id } : {},
    );
    if (error) throw error;
    setLink({
      url: `${window.location.origin}/admin#invite=${data as string}`,
      about: target
        ? `Send this to ${target.email}. It lets them choose a new password.`
        : "Send this to the person you want to add. They choose their own email and password.",
    });
  });
  const remove = useChange(async (e: Editor) => {
    const { error } = await siteDb().rpc("remove_editor", { _user: e.user_id });
    if (error) throw error;
  }, "Removed");

  return (
    <Panel title="Editors" about="People who can open this dashboard and change the website.">
      {editors.isPending ? (
        <Loading />
      ) : editors.error ? (
        <LoadError error={editors.error} retry={() => void editors.refetch()} />
      ) : (
        <ul className="divide-y divide-border border border-border">
          {editors.data.map((e) => (
            <li key={e.user_id} className="flex flex-wrap items-center gap-x-3 gap-y-2 p-3">
              <span className="min-w-0 flex-1 truncate">
                {e.email}
                {e.user_id === me ? <span className="text-primary"> (you)</span> : null}
              </span>
              {e.user_id === me ? null : (
                <span className="flex gap-1">
                  <Button size="sm" variant="ghost" onClick={() => invite.mutate(e)}>
                    <KeyRound /> Password link
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setRemoving(e)}>
                    Remove
                  </Button>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
      <Button
        variant="outline"
        className="mt-4"
        disabled={invite.isPending}
        onClick={() => invite.mutate(null)}
      >
        <UserPlus /> Create an invite link
      </Button>
      {link ? (
        <div className="mt-4 border border-primary/50 bg-background p-4">
          <p>{link.about} It works once and lasts 7 days.</p>
          <div className="mt-3 flex gap-2">
            <Input readOnly value={link.url} aria-label="Link" onFocus={(e) => e.target.select()} />
            <Button
              onClick={() =>
                void navigator.clipboard.writeText(link.url).then(
                  () => toast.success("Link copied"),
                  () => toast.error("Couldn't copy. Select the link and copy it yourself."),
                )
              }
            >
              <Copy /> Copy
            </Button>
          </div>
        </div>
      ) : null}
      <Confirm
        open={removing !== null}
        title="Remove this editor?"
        action="Remove"
        onConfirm={() => removing && remove.mutate(removing)}
        onClose={() => setRemoving(null)}
      >
        {removing?.email} won&apos;t be able to open the dashboard any more. Everything they added
        stays.
      </Confirm>
    </Panel>
  );
}

function Password() {
  const [password, setPassword] = useState("");
  const save = useChange(async () => {
    const { error } = await siteDb().auth.updateUser({ password });
    if (error) throw error;
    setPassword("");
  }, "Password changed");
  return (
    <Panel title="Your password">
      <form
        className="max-w-sm space-y-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (password.length < 8) toast.error("Use at least 8 characters.");
          else save.mutate(undefined);
        }}
      >
        <Label htmlFor="new-password">New password</Label>
        <div className="flex gap-2">
          <Input
            id="new-password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button type="submit" variant="outline" disabled={!password || save.isPending}>
            Change
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">At least 8 characters.</p>
      </form>
    </Panel>
  );
}

export function Settings({ me }: { me: string }) {
  const { data, isPending, error, refetch } = useRows<{ id: number; content: Content }>(
    "site_settings",
    "id",
  );
  const row = data?.[0];
  const open = row?.content["contributions_open"] !== false;
  const toggle = useChange(async (on: boolean) => {
    await db.update("site_settings", 1, {
      content: { ...row?.content, contributions_open: on },
    });
    toast.success(on ? "The guestbook is open" : "The guestbook is closed");
  });
  if (isPending) return <Loading />;
  if (error) return <LoadError error={error} retry={() => void refetch()} />;
  return (
    <>
      <PageTitle title="Settings">Site-wide text, the guestbook, and who can edit.</PageTitle>
      <div className="space-y-6">
        <Panel title="Guestbook">
          <label className="flex cursor-pointer items-center gap-3">
            <Switch checked={open} onCheckedChange={(on) => toggle.mutate(on)} />
            {open ? "Visitors can send notes and wishes" : "Closed to new notes and wishes"}
          </label>
        </Panel>
        <Panel title="Name and footer">
          <ContentForm
            value={row?.content ?? {}}
            fields={siteFields}
            history={{ table: "site_settings", id: "1" }}
            onSave={(content) => db.update("site_settings", 1, { content })}
          />
        </Panel>
        <Editors me={me} />
        <Password />
      </div>
    </>
  );
}
