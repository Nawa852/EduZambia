# ECZ archive

`catalogue.py` parses labelled links from downloaded catalogue HTML into deduplicated JSON and staging CSV. Run with HTML path, JSON output and CSV output. It separates religious education subject codes from years and does not assert cover verification or file availability.

Import CSV through `COPY public.ecz_import_staging(kind,payload)` using the managed import session, then merge catalogue metadata with a set-based data write. Preserve source keys, permission basis and gap notes. Never mirror third-party notes or solutions under ECZ permission. Do not mark questions reviewed without comparing original pages; diagram questions require faithful diagram capture. Questions without verified marking schemes retain null answers. Use protected administrator access for future question ingestion.

Current initial batch: 473 Grade 12 catalogue links (24 catalogue subject labels; uneven 2009–2024 coverage). One 2024 Mathematics GCE Paper 1 cover was checked; four text-only questions were visually reviewed. Its other 19 questions, all other paper extractions, Grade 7/9 coverage and official answers are unverified/unindexed. This is not a complete historical archive.
