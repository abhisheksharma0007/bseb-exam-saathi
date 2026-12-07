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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Answer checking, test scoring, XP and streaks run in SECURITY DEFINER SQL functions (check_answer, start_test, submit_test, attempt_review); `questions.correct_index`/`explanation` have no column grant, so never select `*` on questions — use `Q_COLS`. Why: students must not read answers or forge scores.
- Admin access = rows in `user_roles` (super_admin, content_admin, question_editor, support_admin) checked by `is_staff`/`is_content_staff`/`has_role` in RLS; the first signed-up user becomes super_admin via the signup trigger. Why: no frontend-only permission checks.
- AI Teacher and answer evaluation stream from the server route `/api/ai-teacher` through Lovable AI Gateway; model and prompt come from `app_settings.ai`. Why: admins switch models without code changes and keys stay server-side.
- Plan prices/limits live only in the `plans` table. Why: no hardcoded prices.
- Uploaded files go to the private `content` bucket with long-lived signed URLs (public buckets are blocked by workspace policy).
- Direct content-object reads and signed-link creation are restricted to the uploader (`owner_id = auth.uid()::text`) or `is_staff`; students consume authorized note links instead of browsing the entire private bucket.
- tsconfig relaxes noPropertyAccessFromIndexSignature/exactOptionalPropertyTypes/noUncheckedIndexedAccess/noImplicitReturns to keep form-heavy admin code readable.
- Mistakes, spaced revision, chapter mastery, adaptive selection and readiness are computed in SQL (check_answer writes mistakes/revision_items; chapter_mastery/adaptive_questions/readiness/admin_insights RPCs). Why: students cannot forge progress and every number shown comes from real answers.
- The Exam Mentor is `mode: "mentor"` on `/api/ai-teacher`; it only receives the student's real RPC data as context. Why: one AI route, no invented performance data.

- Student and admin shells share the app-workspace scope and semantic CSS tokens; use compact design-system controls and unframed page sections to keep all screens visually consistent.
- All shared brand placements use the Logo component with a bundled raster symbol and live typeset name; derive favicon and install icons from that same symbol so branding stays consistent and lettering stays readable.
- Query freshness is controlled by the shared query policy; retain cached screens for one minute, invalidate affected keys after writes, and clear all cached data on identity changes to avoid both redundant reads and cross-account data.
- Defer authenticated work outside auth callbacks, deduplicate profile reads and discard stale identity responses; callbacks hold the auth lock and must not trigger competing reads synchronously.
- Authenticated route guard uses getSession (local) instead of getUser per navigation. Why: avoids a network round-trip on every page change; RLS enforces access server-side.
- AI/notes reports use owner-scoped content_reports; MCQs retain question_reports. Why: streamed answers need moderation without changing quiz scoring.
- Account deletion is an idempotent owner-request RPC followed by authorized server-side staff processing, storage removal, student-data purge and Auth deletion in that order. Why: failures retain a retryable request rather than silently leaving orphaned private data.
- Native clients use the bearer-verified /api/public/mobile/ai-teacher endpoint, sharing the website teacher handler without purchase CTAs. Why: external native requests cannot rely on website viewer cookies.
- App emails use Lovable managed sending through the server-only template helper and verified sender domain; never add email queues, browser sends, or custom unsubscribe pages. Why: delivery, suppression and unsubscribe handling stay centralized and secure.

- Academic board choices live in education_boards; profile, subject and test board_code scope selection, while chapters/questions/notes inherit their subject board. Preserve legacy BSEB data, validate test/question board consistency in SQL and never copy syllabus between boards. Why: expansion must not mix curricula or invent content.
- Source-linked materials live in academic_resources with board/class/subject/session scope, original publisher attribution and staff-only editing; link publisher files instead of rehosting them. Why: students need usable material while admins can replace sources without copying private creator content.
- Keep the publisher URL verification manifest separate from the live resource catalog; student screens read only the editable database catalog. Why: audit provenance survives edits without stale duplicate materials appearing in the app.
- Adaptive selection intersects requested subjects with the authenticated profile in SQL and derives difficulty only from that academic scope. Why: caller-supplied IDs and old-board history must not mix curricula.
- All board selection surfaces use the shared searchable BoardSelect dialog with national/state filters and preserved board codes. Why: long native dropdowns obscure board choices on phones and inconsistent pickers break selection flows.
