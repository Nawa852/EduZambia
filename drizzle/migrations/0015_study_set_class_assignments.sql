CREATE OR REPLACE FUNCTION public.is_class_learner(_class_id uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT EXISTS (SELECT 1 FROM public.class_enrollments e WHERE e.class_id = _class_id AND e.student_id = (select auth.uid()) AND e.status = 'active') $$;

CREATE TABLE public.study_set_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id uuid NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  teacher_id uuid NOT NULL DEFAULT auth.uid(),
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 300),
  subject text NOT NULL DEFAULT 'General',
  pack jsonb NOT NULL,
  instructions text NOT NULL DEFAULT '' CHECK (char_length(instructions) <= 2000),
  due_date date,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX study_set_assignments_class_idx ON public.study_set_assignments (class_id, created_at DESC);
CREATE INDEX study_set_assignments_teacher_idx ON public.study_set_assignments (teacher_id);
GRANT SELECT, INSERT, DELETE ON public.study_set_assignments TO authenticated;
GRANT ALL ON public.study_set_assignments TO service_role;
ALTER TABLE public.study_set_assignments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Class teacher and enrolled learners read study assignments" ON public.study_set_assignments FOR SELECT TO authenticated USING (public.teacher_owns_class(class_id) OR public.is_class_learner(class_id));
CREATE POLICY "Class teacher assigns study sets" ON public.study_set_assignments FOR INSERT TO authenticated WITH CHECK (teacher_id = (select auth.uid()) AND public.teacher_owns_class(class_id));
CREATE POLICY "Class teacher removes study assignments" ON public.study_set_assignments FOR DELETE TO authenticated USING (public.teacher_owns_class(class_id));

CREATE OR REPLACE FUNCTION public.owns_study_assignment(_id uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT EXISTS (SELECT 1 FROM public.study_set_assignments a JOIN public.classes c ON c.id = a.class_id WHERE a.id = _id AND c.teacher_id = (select auth.uid())) $$;
CREATE OR REPLACE FUNCTION public.can_study_assignment(_id uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT EXISTS (SELECT 1 FROM public.study_set_assignments a JOIN public.class_enrollments e ON e.class_id = a.class_id WHERE a.id = _id AND e.student_id = (select auth.uid()) AND e.status = 'active') $$;

CREATE TABLE public.study_set_assignment_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id uuid NOT NULL REFERENCES public.study_set_assignments(id) ON DELETE CASCADE,
  student_id uuid NOT NULL DEFAULT auth.uid(),
  note_id uuid,
  cards_total integer NOT NULL DEFAULT 0 CHECK (cards_total >= 0),
  cards_known integer NOT NULL DEFAULT 0 CHECK (cards_known >= 0),
  mastery_percent integer NOT NULL DEFAULT 0 CHECK (mastery_percent BETWEEN 0 AND 100),
  quiz_percent integer CHECK (quiz_percent BETWEEN 0 AND 100),
  started_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (cards_known <= cards_total),
  UNIQUE (assignment_id, student_id)
);
CREATE INDEX study_set_assignment_progress_student_idx ON public.study_set_assignment_progress (student_id);
GRANT SELECT, INSERT, UPDATE ON public.study_set_assignment_progress TO authenticated;
GRANT ALL ON public.study_set_assignment_progress TO service_role;
ALTER TABLE public.study_set_assignment_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Learner and class teacher read assignment progress" ON public.study_set_assignment_progress FOR SELECT TO authenticated USING (student_id = (select auth.uid()) OR public.owns_study_assignment(assignment_id));
CREATE POLICY "Enrolled learner starts own assignment progress" ON public.study_set_assignment_progress FOR INSERT TO authenticated WITH CHECK (student_id = (select auth.uid()) AND public.can_study_assignment(assignment_id));
CREATE POLICY "Enrolled learner updates own assignment progress" ON public.study_set_assignment_progress FOR UPDATE TO authenticated USING (student_id = (select auth.uid())) WITH CHECK (student_id = (select auth.uid()) AND public.can_study_assignment(assignment_id));

CREATE OR REPLACE FUNCTION public.notify_study_set_assigned() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  INSERT INTO public.notifications (user_id, type, title, message, link)
  SELECT e.student_id, 'study_set_assigned', 'New study set from your teacher', NEW.title || CASE WHEN NEW.due_date IS NOT NULL THEN ' · due ' || to_char(NEW.due_date, 'DD Mon YYYY') ELSE '' END, '/dashboard'
  FROM public.class_enrollments e WHERE e.class_id = NEW.class_id AND e.status = 'active';
  RETURN NEW;
END $$;
CREATE TRIGGER study_set_assigned_notify AFTER INSERT ON public.study_set_assignments FOR EACH ROW EXECUTE FUNCTION public.notify_study_set_assigned();

CREATE OR REPLACE FUNCTION public.school_classes_overview(_school_id uuid)
RETURNS TABLE(class_id uuid, class_name text, grade text, subject text, teacher_name text, enrolled integer, register_learners integer, marked_today integer, present_today integer)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_today date := (now() AT TIME ZONE 'Africa/Lusaka')::date;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.schools s WHERE s.id = _school_id AND s.owner_id = auth.uid()) THEN RAISE EXCEPTION 'Not your school'; END IF;
  RETURN QUERY
  SELECT c.id, c.name, c.grade, c.subject, COALESCE(p.full_name, 'Teacher'),
    (SELECT count(*)::int FROM public.class_enrollments e WHERE e.class_id = c.id AND e.status = 'active'),
    (SELECT count(*)::int FROM public.class_register_students r WHERE r.class_id = c.id AND r.active),
    (SELECT count(*)::int FROM public.class_register_attendance a JOIN public.class_register_students r ON r.id = a.register_student_id WHERE r.class_id = c.id AND r.active AND a.date = v_today),
    (SELECT count(*)::int FROM public.class_register_attendance a JOIN public.class_register_students r ON r.id = a.register_student_id WHERE r.class_id = c.id AND r.active AND a.date = v_today AND a.status IN ('present','late'))
  FROM public.classes c
  JOIN public.school_members m ON m.user_id = c.teacher_id AND m.school_id = _school_id AND m.member_role = 'teacher'
  LEFT JOIN public.profiles p ON p.id = c.teacher_id
  WHERE c.archived = false
  ORDER BY c.name, c.id LIMIT 300;
END $$;

REVOKE EXECUTE ON FUNCTION public.is_class_learner(uuid), public.owns_study_assignment(uuid), public.can_study_assignment(uuid), public.school_classes_overview(uuid), public.notify_study_set_assigned() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_class_learner(uuid), public.owns_study_assignment(uuid), public.can_study_assignment(uuid), public.school_classes_overview(uuid) TO authenticated;