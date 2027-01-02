# XamPilot — RRB + SSC CGL

Responsive preparation portfolio with automatic study totals, scoring, question coverage,
weighted accuracy, rolling/weekly/monthly analysis, adaptive routine, CBAT and shared study resources.
Railway and SSC paths are peers. ALP and Group D are excluded from the calendar.

## Deployment

The GitHub `master` branch is the Netlify site source. Netlify runs the configured npm build step.
The deployment now uses **authenticated cloud mode**. Existing local browser data remains under `mission2027.v1` on its original origin; transfer it explicitly after backup. Never commit a personal workbook or JSON backup.

### Activate multi-user cloud mode

1. Create a dedicated Supabase project. Apply
   `supabase/migrations/202701010001_mission_workspaces.sql` using the SQL editor or CLI.
2. Enable email/password sign-up and email confirmation in Authentication. Set Site URL
   to `https://xampilot.netlify.app/` and allow that exact URL as a redirect.
   Configure production SMTP and review auth rate limits before inviting users. The default email service is restricted to project team members.
3. `mission-config.js` contains the project URL and **publishable** key with
   `requireAuth: true`. Never place a service-role/secret key in this repository.
4. Deploy. Verify two independent test accounts can sign up, sign in, save and retrieve only
   their own data; confirm anonymous and cross-account requests are denied. Verify recovery
   links, sync conflict handling and sign-out before using real data.
5. After signing in, import a private workbook/JSON backup, or explicitly transfer the
   existing browser workspace from Settings. The old local workspace is not automatically
   uploaded or erased. Remove it only after verifying a successful cloud save and backup.

The database stores one versioned JSON workspace per authenticated user (including study,
mocks, sections, CBAT, applications, syllabus and preferences), protected by PostgreSQL
row-level security. Revision-checked updates detect concurrent edits. On conflict or network
failure, export a JSON backup before reloading; do not assume that unsaved changes are synced.
The Supabase JS 2.49.4 browser SDK is bundled in vendor/ under its MIT license.

RRB default +1/−1/3 and SSC CGL Tier-I +2/−0.5; adjust scoring to the actual notice/test.
Time benchmarks are editable planning defaults, not verified 2027 exam durations.
Monthly personal milestones and weekly goals mirror the workbook; allocation includes English
for SSC CGL, so subject baselines intentionally differ from the railway-only workbook.

## Profiles and community comparison

Private profile fields are stored in the existing owner-only workspace. Show profile data
only to its owner; the opt-in comparison feature exposes only a chosen display name and
aggregate metrics. Imports and study-data resets retain the active account's profile.
To activate comparisons on the live Supabase project, run
`supabase/migrations/202701020001_xampilot_comparisons.sql` in the SQL Editor.
This adds a restricted, read-only comparison RPC, not a public table. Authenticated users
must opt in with a display name before retrieving others' opted-in summaries.
Study totals span all subjects; mock metrics can be filtered by exam over 7/30/90 days
(IST). Records are self-reported, not official scores. Turning sharing off and syncing the
profile removes the user from future comparison requests. Test with two real consented
test accounts before broader release. The original private workspace RLS is unchanged.

## Self-service account deletion

Apply `supabase/migrations/202701020002_xampilot_delete_account.sql` in the SQL
Editor to activate the Delete profile control in Account Settings. Running the
migration only creates a function; it does not erase existing data. The user must
re-enter their password and type DELETE. The restricted database function checks
the caller's identity, live session and recent password authentication before
deleting only that caller's Auth account. Its workspace cascades automatically.
The local session is cleared; previously exported copies and infrastructure
backups are not erased by this operation. No service-role key is exposed to the
browser. Test with a disposable account, never an active user's account.

## Automatic mock entry and exam patterns

Run `supabase/migrations/202701020003_xampilot_exam_patterns.sql` in the project SQL
Editor. It installs a shared, authenticated read-only reference table. The client
loads it after sign-in; identical bundled defaults are available until configured
or if unavailable. The catalog stores prior-cycle patterns (not confirmed 2027
rules), including source URLs and rational penalty numerators/denominators.
New mock records derive whole right/wrong counts from the entered raw score
and attempts. Entered raw marks (including negatives and decimals) are retained;
counts are rounded as in the original Excel tracker, estimated counts are labelled,
and out-of-range scores are rejected. Apply the raw-score comparison migration
for consistent community averages.
Custom patterns are required for unknown or shortened tests. Original historical
records remain editable with their recorded counts and rules. Actual time taken
cannot be inferred; it remains optional. Score snapshots store the selected pattern
ID and source with each record so later catalog changes do not rewrite history.

### Preferred exams and expanded shared catalog (January 2027)

Apply `supabase/migrations/202701020005_xampilot_preferred_exams.sql` once in the Supabase SQL Editor. This idempotent migration creates or expands the authenticated read-only shared `exam_patterns` catalog, adds subject presets, and preserves confirmed entries and all user workspace data. It can also be applied if the earlier exam-pattern migration was not run. Existing users choose their preferred exams in My profile and save. New mock/section records are restricted to those choices; historical exams remain visible and may be edited. Custom exam names and remembered uniform-marking patterns are stored privately in the existing per-user profile JSON payload. Exam cycles and variable-weight papers must be verified against their own notification. Pending patterns need the actual mock's scoring rules; the app never infers correct/wrong counts from mixed marking schemes. The bundled reference catalog keeps the UI usable before database migration, and authenticated database rows take priority when available.


## Shared Resources (Phase 1)
Apply `supabase/migrations/202701020007_xampilot_resources.sql` in the existing project
before deploying the Resources UI. The migration creates only new tables/functions,
sets RLS, and inserts verified source links. Do not issue service-role credentials to
the frontend. Grant the dedicated resource-publishing role by looking up the intended
administrator's verified Auth user UUID, then inserting that UUID into
`public.xampilot_resource_admins` via the SQL editor. This role does not grant access
to other users' workspaces or progress. Administrators can unpublish instead of deleting.

Regular users can browse published entries and save private bookmarks and reading status.
Resources are server-filtered and paginated (20 per page). Links to candidate response
sheets and notices are explicitly distinguished from public question papers. Only link
to authorized public material. Seed entries are manually curated; scheduled news ingestion
and generated summaries are not included in Phase 1. CBAT history is accessible in Daily study.

### Dedicated PYQ Library
Apply `supabase/migrations/202701020008_xampilot_pyq_library.sql` before deploying the updated Resources UI. This backward-compatible migration separates study updates from PYQs and provides server-side paper/archive/notice filters, with direct papers ordered first. It adds official 2026 paper links and archive collections without copying files or candidate response sheets. Bookmarks and access policies are preserved. The source catalog is manually curated; it is not an exhaustive inventory of all exam papers.

### Temporary resource pause
Resources are currently disabled by `const RESOURCES_ENABLED=false` in `mission.js`. The navigation item is hidden, old `#resources` links redirect to Overview, and the app does not fetch the resource catalog while disabled. The resource implementation, database tables, data, and account permissions remain intact. Change the flag to `true` and redeploy to restore the feature without a migration. This is an application feature pause, not a database access-control change.

### Personal preparation tools

- **Mistakes and spaced revision:** save questions and corrections in the private workspace. First review is due the next day; successful recall schedules subsequent reviews after 3, 7, 14 and 30 days, with the fifth success completing the sequence. "Review again" resets to tomorrow.
- **Exam dates:** user-entered confirmed or tentative dates, with optional official source links, drive countdowns. No inferred official dates.
- **Study consistency:** calendar-year heatmap of logged study hours relative to the daily target.
- **Readiness:** stage-specific full-mock score (45%), weighted accuracy (25%), exam-tagged active study days (15%) and tracked syllabus coverage (15%). Each component is capped at its target; the score requires at least two valid full mocks, usable accuracy and syllabus data. It is not a selection probability.
- **Weekly report:** last seven days including today versus the preceding seven days. Uses valid full mocks and actual logged study duration.
- **Appearance and app:** System/Light/Dark device-local preference; browser-based standalone installation. Service worker caches only public offline fallback assets, never private records. Online access remains necessary for account data.

Mistake and exam date arrays are backward-compatible extensions of the existing workspace JSON; no database schema or paid AI service is required. Existing backups without these arrays remain valid.
