CREATE TABLE public.document_breakdowns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  content_hash text NOT NULL,
  source_kind text NOT NULL CHECK (source_kind IN ('past_paper','teacher_resource','learner_note')),
  title text NOT NULL DEFAULT 'Untitled',
  subject text, grade text, year int, paper_label text,
  summary text, topics jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_shared boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (owner_id, content_hash)
);
CREATE INDEX ON public.document_breakdowns (content_hash);
CREATE TABLE public.question_bank (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  breakdown_id uuid NOT NULL REFERENCES public.document_breakdowns(id) ON DELETE CASCADE,
  owner_id uuid NOT NULL,
  source_kind text NOT NULL,
  subject text, grade text, year int, paper_label text,
  question_number text, question text NOT NULL, answer text, marks int, topic text,
  diagram_path text,
  is_shared boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON public.question_bank (subject, grade);
CREATE INDEX ON public.question_bank (breakdown_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.document_breakdowns TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.question_bank TO authenticated;
GRANT ALL ON public.document_breakdowns TO service_role;
GRANT ALL ON public.question_bank TO service_role;
ALTER TABLE public.document_breakdowns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.question_bank ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read shared or own breakdowns" ON public.document_breakdowns FOR SELECT TO authenticated USING (is_shared OR owner_id = auth.uid());
CREATE POLICY "insert own breakdowns" ON public.document_breakdowns FOR INSERT TO authenticated WITH CHECK (owner_id = auth.uid() AND (NOT is_shared OR (source_kind <> 'learner_note' AND (public.has_role(auth.uid(),'teacher') OR public.is_platform_admin(auth.uid())))));
CREATE POLICY "delete own breakdowns" ON public.document_breakdowns FOR DELETE TO authenticated USING (owner_id = auth.uid());
CREATE POLICY "read shared or own questions" ON public.question_bank FOR SELECT TO authenticated USING (is_shared OR owner_id = auth.uid());
CREATE POLICY "insert own questions" ON public.question_bank FOR INSERT TO authenticated WITH CHECK (owner_id = auth.uid() AND (NOT is_shared OR (source_kind <> 'learner_note' AND (public.has_role(auth.uid(),'teacher') OR public.is_platform_admin(auth.uid())))));
CREATE POLICY "update own questions" ON public.question_bank FOR UPDATE TO authenticated USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid() AND (NOT is_shared OR (source_kind <> 'learner_note' AND (public.has_role(auth.uid(),'teacher') OR public.is_platform_admin(auth.uid())))));
CREATE POLICY "delete own questions" ON public.question_bank FOR DELETE TO authenticated USING (owner_id = auth.uid());
CREATE POLICY "read diagrams" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'question-diagrams');
CREATE POLICY "upload own diagrams" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'question-diagrams' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "delete own diagrams" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'question-diagrams' AND (storage.foldername(name))[1] = auth.uid()::text);