CREATE TABLE public.curriculum_assessment_specs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_name text NOT NULL,
  exam_code text NOT NULL,
  level text NOT NULL DEFAULT 'O-Level',
  framework text NOT NULL DEFAULT 'CBC_2023',
  specification jsonb NOT NULL DEFAULT '{}'::jsonb,
  source_url text NOT NULL,
  source_title text NOT NULL,
  source_page integer,
  verification_status text NOT NULL DEFAULT 'official_assessment_scheme',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(subject_name, exam_code)
);
GRANT SELECT ON public.curriculum_assessment_specs TO anon, authenticated;
GRANT ALL ON public.curriculum_assessment_specs TO service_role;
ALTER TABLE public.curriculum_assessment_specs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Official assessment specifications are readable" ON public.curriculum_assessment_specs FOR SELECT TO public USING (true);
COMMENT ON TABLE public.curriculum_assessment_specs IS 'Concise structural assessment guidance with official source provenance; contains no ECZ exemplar items.';
CREATE UNIQUE INDEX IF NOT EXISTS curriculum_subjects_framework_grade_code_key ON public.curriculum_subjects (framework, grade, code);
CREATE UNIQUE INDEX IF NOT EXISTS curriculum_topics_subject_code_key ON public.curriculum_topics (subject_id, code) WHERE code IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS curriculum_competences_topic_code_key ON public.curriculum_competences (topic_id, code);