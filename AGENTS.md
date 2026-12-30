# Architecture rules

- Keep the existing shared React theme and navigation components authoritative so visual updates remain consistent across stakeholder pages.
- Authentication callbacks must stay synchronous; defer database reads until after the callback to avoid authentication-lock deadlocks.
- Curriculum drafts must retain source provenance and review status; never present synthetic competence codes as verified CDC codes.
- Reuse the existing authenticated teacher generation function and validate structured drafts before applying them.
- Lesson-generator callers share a session-aware invoker: reject missing sessions locally, send the current user token explicitly, and refresh/retry a 401 only once to preserve authentication without retry loops.
- Teacher plans and schemes share a non-forced curriculum/setup → editable draft → export flow; preserve existing print formats and expose unverified source status.
- Retired social and video records remain owner-scoped; group rosters require membership, and profile reads require ownership, an active teaching/family connection, or protected admin authorization to preserve student privacy.
- Open educational imports use a separate source-URL-deduplicated catalogue with protected admin writes; full text requires recorded per-item licence and attribution, and reading levels never imply official curriculum verification.
- Student and teacher home share WorkspaceHome and plus-menu creation sheets; dashboard view query parameters select embedded workspace views, and shared navigation matches those parameters so tabs remain exclusive without reopening retired routes. WorkspaceRouteGate preserves canonical workspace/menu destinations and owner-scoped records to prevent data loss.
- Share workspace theme tokens across education roles; academic results use guarded school-owned transactions for review, publication, certificates and audit.
- Print creation documents and report cards through an isolated cloned document surface so exports omit navigation, modal chrome, and inactive review tabs.
- Source-checked curriculum drafts retain topic codes, outcome summaries and PDF-page provenance deterministically; generated teaching detail remains reviewable, and copyrighted source documents are linked rather than mirrored.
- Store validated study packs and recall/quiz progress as versioned tagged envelopes in existing owner-scoped notes, reusing note folders so generated sets persist across devices without a parallel unprotected store.
- Save successful Solve conversations as tagged owner-scoped notes and exclude them from Study Sets; this keeps answer history private and reloadable without storing uploaded binary attachments in history.
- Use lazy-opened, disposable Three.js teaching models for Apps; label simplified scale and preserve non-3D learning text when WebGL is unavailable.
- Study-kit, study-chat and workplace inference use the server-only AI Gateway SDK with authenticated end-user guards; this replaces broken legacy API transport without exposing inference credentials to clients.
- Teacher classroom tools remain embedded in the shared workspace; term files reuse owner-scoped document notes, source snapshots travel with saved plans, and schemes preassign syllabus topics before inference to prevent false provenance or disconnected term workflows.
- Class-enrollment policies use a caller-scoped ownership helper to break cross-table recursion; teacher guardian recipients are resolved through a teaching-connection-checked function rather than exposing guardian-link contact records.
- Teacher documents preserve editable draft metadata in versioned hidden note envelopes; exports explicitly select paper, key or both and render Word tables as cells to keep learner copies answer-free.
- Teacher timetables reuse owner-scoped notes, validate non-overlapping periods, and pass explicit schedule text into forecasts so no parallel store or invented lesson times are needed.
- Teacher reference creators use a shared three-step source/details/review wizard and sample-derived template instructions; reference output is layout evidence, never authoritative curriculum or grading policy.
- The repeatable CDC importer splits combined books into real subject-grade guides and validates topic codes, outcomes and PDF pages; official assessment structures guide Form 4 practice papers without overriding teacher settings or reproducing exemplar items.
- Document breakdowns use authenticated owner/shared question records and a content-hash cache; learner notes remain private and saved Q&A, flashcards and uploaded diagrams require no new inference.
- Home overview and teacher document groups reuse existing owner-scoped records and shared creation sheets; query-aware navigation keeps the new screen layout connected without a parallel store.
- Source-first creation reuses owner-scoped tagged notes for resumable creation sessions and grouped Lesson Sets, private study-resource originals, the existing Study Set engine and authenticated lesson invoker; local extraction and existing-question selection avoid duplicate inference and parallel content stores.
- Manual class-register learners are separate from authenticated profiles; only enrolled accounts may be linked, and daily register corrections retain an audit trail so teacher-entered names never impersonate accounts.
- School timetable periods, lessons and substitutions are school-owner-managed records with database-enforced clash rules; teachers and learners read only their own week through a caller-scoped function, so staff names and cover notes never leak across schools or classes.

- Shared upload, library and audiobook reads use the authenticated shared-file-access function; signing checks the file-folder owner’s sharing record, while direct storage reads stay owner-scoped to prevent forged catalogue entries from exposing private files.

- Teacher teams are joined only through a code-checked function and share immutable document snapshots that members copy into their own owner-scoped notes; live notes are never exposed to colleagues.
