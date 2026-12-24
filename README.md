# Birthday Celebration Planner

A birthday scrapbook website with photographs, letters, voice notes, films and a guestbook, plus a
private dashboard at `/admin` where editors change all of it.

## How it works

- **Website:** Home, Guestbook, Messages and Memories. Everything published in the dashboard shows
  straight away.
- **Dashboard:** `/admin`. Editors join with a one-time invite link (Settings → Editors).
- **Names:** change the birthday person or anyone else once, under Names, and it changes everywhere.
- **Guestbook:** visitors can send a note, a photo or a wish. It waits in the Inbox until an editor
  approves it.
- **Database:** a Supabase project set in `src/lib/site-config.ts`. The values there are public ones.

### Setting up another Supabase project

1. Run `supabase/migrations/20261223191446_0001_cms_foundation.sql`, then
   `db/002_site_api_and_editors.sql` and `db/003_names.sql`, in the SQL editor.
2. Deploy `db/functions/editor-invite` as an edge function with JWT verification off.
3. Set `VITE_SITE_DB_URL` and `VITE_SITE_DB_KEY` (the publishable key), or edit `site-config.ts`.
4. Make the first invite in the SQL editor, then open `/admin#invite=CODE`:

   ```sql
   with c as (select encode(extensions.gen_random_bytes(24), 'hex') as code),
        i as (insert into editor_invites (code_hash)
              select encode(extensions.digest(code, 'sha256'), 'hex') from c)
   select code from c;
   ```

   The same query gets you back in if the only editor loses their password. Use a new email.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/0f80b96a-b527-5263-ba12-16dba31e1805).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
