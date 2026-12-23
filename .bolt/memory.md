# Project memory

## Product intent & audience

- Project: "A Little World for Harsh" — a personal birthday website (Vite + React) with pages: Home, Guestbook, Messages & Wishes, Memories.
- Primary goal (approved direction): a full private CMS/admin dashboard so the owner manages all site content (photos, videos, audio, text, sections, quiz/challenges, guestbook) with no code edits and no per-change Lovable requests.
- Audience is split: the owner/admin (non-technical, needs a visual dashboard) and visitors (read-only + moderated submissions).
- A drafted-but-never-applied database schema existed matching the CMS requirements; actual database was empty as of planning.

## Brand personality & voice

- Warm, playful, intimate personal tone ("A Little World for Harsh", handwritten-style greetings, wax-seal/envelope metaphors, "Admit One" ticket motifs).
- Content is gift-like and affectionate: letters, wishes, voice notes, memory photos, hidden secret messages and interactive surprises.

## Visual design & UX direction

- Existing visual design must be preserved exactly; CMS changes content only, not layout/style.
- Notable existing design elements to keep working: hero with handwritten greeting, 5-photo collage with captions, cake section, "birthday film" section, chapter cards, guestbook notes + guest photo grid, sealed-envelope hidden message interaction, wax-seal game, memories "darkroom" treatment (12 photos), hidden undeveloped-photo challenge, quote-based quiz, 404 page.
- Admin dashboard UX: clean, non-technical, visual-first; modules — Overview, Media Library, Page Editor, Photos, Videos, Audio, Memories, Letters & Wishes, Guestbook, Challenges & Quizzes, Website Settings, Visitor Submissions.
- Editing patterns: per-section editors, drag-and-drop section reordering, show/hide toggles, media picker with previews, "used in" references on media items.
- Publish workflow: every section/collection item has draft vs published state; Preview shows draft applied to real page; live site unchanged until Publish.

## Decisions, constraints & rationale

- Backend stays on the existing Lovable Cloud setup; no new backend or DB migration.
- All hardcoded site content moves to database tables (media assets incl. YouTube/Vimeo embeds, pages/sections with reorder+visibility, memories, guestbook, letters, wishes, audio messages, videos, challenges/quizzes, site settings, submissions, version history). Existing sample content is seeded so day-one visuals are unchanged.
- Video strategy: direct upload for short clips (~1–2 min); YouTube/Vimeo links preferred for longer videos (no storage cost, auto thumbnails). Storage usage shown in dashboard.
- Quiz answers checked server-side, never sent to browser.
- Visitor submissions (guestbook notes, wishes) are rate-limited and held for moderation before publishing.
- Security: email/password admin auth with server-side admin role check, RLS on all tables (visitors read only published content), locked storage buckets for site media.
- Version history with restore capability included.
- Implementation phases: (1) schema + seed + storage + admin auth, (2) Media Library + video/audio, (3) public site reads from DB, (4) Page Editor + publishing + live preview, (5) collection screens + submissions moderation, (6) polish + overview + version history.
- No changes were made yet; awaiting owner approval before Phase 1.

## Open questions & assumptions

- Assumption: the drafted DB schema can be applied as-is once approved.
- Assumption: owner's admin account(s) will be designated during Phase 1.
- Open: exact storage budget/cost limits on the current cloud plan; whether direct video uploads beyond ~1–2 min are desired despite cost.
- Open: which media items in seeded content are placeholders (e.g., voice note recordings) and need real uploads from the owner.