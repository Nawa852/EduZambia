ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS ts_number text,
  ADD COLUMN IF NOT EXISTS school_emis_number text,
  ADD COLUMN IF NOT EXISTS teacher_setup_complete boolean NOT NULL DEFAULT false;

COMMENT ON COLUMN public.profiles.ts_number IS 'Teacher Service number supplied by the teacher for document headers; not an official verification marker.';
COMMENT ON COLUMN public.profiles.school_emis_number IS 'School EMIS identifier supplied by the teacher or school.';
COMMENT ON COLUMN public.profiles.teacher_setup_complete IS 'Whether the teacher completed the concise document-identity setup.';

GRANT UPDATE (ts_number, school_emis_number, teacher_setup_complete) ON public.profiles TO authenticated;