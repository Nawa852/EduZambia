# Complete verified syllabus workspace

## What teachers will get
- A single syllabus library covering every official CDC syllabus currently published for ECE, primary, O-level and A-level, with grade/form, subject, topic, outcome, source link and PDF-page evidence.
- The same verified topics available in lesson plans, schemes, assessments, notes, activities and learner study packs.
- Assessments that preserve the clean sample layout and use official ECZ assessment specifications where available, without presenting practice papers as ECZ-issued.
- Clear coverage counts and honest gaps instead of placeholder topics labelled as verified.

## Implementation
1. Read the CDC Digital Library syllabus catalogue and extract every published syllabus PDF, including multi-grade and multi-form documents.
2. Parse topic tables and outcomes into structured records; retain deterministic topic codes, paraphrased outcome summaries, source URLs and PDF pages. Link copyrighted PDFs rather than republishing them.
3. Replace matching draft records and add missing subjects/grades transactionally, with validation for duplicate codes, empty topics and missing provenance.
4. Connect the verified catalogue to all existing generators and preserve the current Nzelu/sample-derived output formats.
5. Add official ECZ assessment-source references and format checks for marks, numbering, marking keys and syllabus scope.
6. Test the data and generation rules, then walk real lesson and assessment generation on a phone-sized screen.

## Coverage rule
Only content checked against its attributed CDC/ECZ document is marked verified. Anything not published or not successfully parsed remains visibly unavailable for aligned generation until an official file is supplied.

## Technical details
- Reuse `curriculum_subjects`, `curriculum_topics`, `curriculum_competences` and `curriculum_source_registry`.
- Apply data through a reviewed migration; keep existing owner-scoped documents unchanged.
- Keep source parsing as a one-time ingestion job, not a backend server or browser-side PDF scraper.
