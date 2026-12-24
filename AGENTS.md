<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- The website's content lives in its own Supabase project (`src/lib/site-config.ts`), not in Lovable Cloud. Pages load it once in the root route through `get_site_content()` and draw it with `src/components/site/sections/`. Never hardcode copy in a page. Why: editors change everything at `/admin`.
- The dashboard is in `src/admin/`. Each thing has one place: screens and the menu in `screens.tsx`, lists of items in `collections.ts`, page text fields in `section-fields.ts`, surprises in `surprise-fields.ts`.
- Never write a person's name in code. Names live in the content and are changed on the Names screen (`names.tsx`, `db/003_names.sql`). A new text column needs one line in `name_places()` so renaming covers it.
- SQL and the edge function for that Supabase project are in `db/`. `supabase/` and `drizzle/` belong to Lovable.
- Shared site pieces (header, footer, Polaroid, cake, video frame, hidden seals) live in `src/components/site/`. Why: the four pages reuse them.
- Colours, fonts and paper/photo effects are tokens and classes in `src/styles.css`; one dark theme only. Why: the palette is fixed by the owner.
