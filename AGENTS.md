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
- Scope creation-workspace theme tokens to student/teacher layouts and creation dialogs so reference-inspired styling does not change other stakeholder interfaces.
- Print creation documents and report cards through an isolated cloned document surface so exports omit navigation, modal chrome, and inactive review tabs.
- Source-checked curriculum drafts retain topic codes, outcome summaries and PDF-page provenance deterministically; generated teaching detail remains reviewable, and copyrighted source documents are linked rather than mirrored.
- Store validated study packs and recall/quiz progress as versioned tagged envelopes in existing owner-scoped notes, reusing note folders so generated sets persist across devices without a parallel unprotected store.
- Save successful Solve conversations as tagged owner-scoped notes and exclude them from Study Sets; this keeps answer history private and reloadable without storing uploaded binary attachments in history.
- Use lazy-opened, disposable Three.js teaching models for Apps; label simplified scale and preserve non-3D learning text when WebGL is unavailable.
- Study-kit, study-chat and workplace inference use the server-only AI Gateway SDK with authenticated end-user guards; this replaces broken legacy API transport without exposing inference credentials to clients.
- Teacher classroom tools remain embedded in the shared workspace; term files reuse owner-scoped document notes, source snapshots travel with saved plans, and schemes preassign syllabus topics before inference to prevent false provenance or disconnected term workflows.
- Class-enrollment policies use a caller-scoped ownership helper to break cross-table recursion; teacher guardian recipients are resolved through a teaching-connection-checked function rather than exposing guardian-link contact records.