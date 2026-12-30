CREATE OR REPLACE FUNCTION public.is_school_staff(_school_id uuid, _user_id uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.schools s WHERE s.id = _school_id AND s.owner_id = _user_id)
      OR EXISTS (SELECT 1 FROM public.school_members m WHERE m.school_id = _school_id AND m.user_id = _user_id AND m.member_role = 'teacher')
$$;
REVOKE EXECUTE ON FUNCTION public.is_school_staff(uuid, uuid) FROM public, anon, authenticated;

CREATE TABLE public.school_periods (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  label text NOT NULL CHECK (char_length(btrim(label)) BETWEEN 1 AND 40),
  start_time time NOT NULL,
  end_time time NOT NULL,
  is_break boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (end_time > start_time),
  UNIQUE (school_id, start_time)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.school_periods TO authenticated;
GRANT ALL ON public.school_periods TO service_role;
ALTER TABLE public.school_periods ENABLE ROW LEVEL SECURITY;
CREATE POLICY "School owner manages periods" ON public.school_periods FOR ALL TO authenticated
  USING (school_id IN (SELECT id FROM public.schools WHERE owner_id = (select auth.uid())))
  WITH CHECK (school_id IN (SELECT id FROM public.schools WHERE owner_id = (select auth.uid())));

CREATE TABLE public.school_timetable_slots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  class_id uuid NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  period_id uuid NOT NULL REFERENCES public.school_periods(id) ON DELETE CASCADE,
  day_of_week smallint NOT NULL CHECK (day_of_week BETWEEN 1 AND 5),
  subject text NOT NULL CHECK (char_length(btrim(subject)) BETWEEN 1 AND 80),
  teacher_id uuid NOT NULL,
  room text NOT NULL DEFAULT '' CHECK (char_length(room) <= 40),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT timetable_class_clash UNIQUE (class_id, day_of_week, period_id),
  CONSTRAINT timetable_teacher_clash UNIQUE (teacher_id, day_of_week, period_id)
);
CREATE UNIQUE INDEX timetable_room_clash ON public.school_timetable_slots (school_id, day_of_week, period_id, lower(btrim(room))) WHERE btrim(room) <> '';
CREATE INDEX school_timetable_slots_school_idx ON public.school_timetable_slots (school_id, day_of_week);
CREATE INDEX school_timetable_slots_period_idx ON public.school_timetable_slots (period_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.school_timetable_slots TO authenticated;
GRANT ALL ON public.school_timetable_slots TO service_role;
ALTER TABLE public.school_timetable_slots ENABLE ROW LEVEL SECURITY;
CREATE POLICY "School owner manages timetable" ON public.school_timetable_slots FOR ALL TO authenticated
  USING (school_id IN (SELECT id FROM public.schools WHERE owner_id = (select auth.uid())))
  WITH CHECK (school_id IN (SELECT id FROM public.schools WHERE owner_id = (select auth.uid())));

CREATE TABLE public.school_substitutions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  slot_id uuid NOT NULL REFERENCES public.school_timetable_slots(id) ON DELETE CASCADE,
  lesson_date date NOT NULL,
  substitute_teacher_id uuid,
  room text NOT NULL DEFAULT '' CHECK (char_length(room) <= 40),
  cancelled boolean NOT NULL DEFAULT false,
  note text NOT NULL DEFAULT '' CHECK (char_length(note) <= 300),
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (slot_id, lesson_date)
);
CREATE INDEX school_substitutions_school_date_idx ON public.school_substitutions (school_id, lesson_date);
CREATE INDEX school_substitutions_teacher_idx ON public.school_substitutions (substitute_teacher_id, lesson_date);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.school_substitutions TO authenticated;
GRANT ALL ON public.school_substitutions TO service_role;
ALTER TABLE public.school_substitutions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "School owner manages substitutions" ON public.school_substitutions FOR ALL TO authenticated
  USING (school_id IN (SELECT id FROM public.schools WHERE owner_id = (select auth.uid())))
  WITH CHECK (school_id IN (SELECT id FROM public.schools WHERE owner_id = (select auth.uid())) AND created_by = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.validate_school_period() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.school_periods p WHERE p.school_id = NEW.school_id AND p.id <> NEW.id AND p.start_time < NEW.end_time AND p.end_time > NEW.start_time) THEN
    RAISE EXCEPTION 'PERIOD_OVERLAP: This time overlaps another period.';
  END IF;
  IF TG_OP = 'UPDATE' AND NEW.school_id <> OLD.school_id THEN RAISE EXCEPTION 'A period cannot move to another school.'; END IF;
  IF NEW.is_break AND EXISTS (SELECT 1 FROM public.school_timetable_slots s WHERE s.period_id = NEW.id) THEN
    RAISE EXCEPTION 'PERIOD_HAS_LESSONS: Remove the lessons in this period before making it a break.';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER validate_school_period BEFORE INSERT OR UPDATE ON public.school_periods FOR EACH ROW EXECUTE FUNCTION public.validate_school_period();

CREATE OR REPLACE FUNCTION public.validate_timetable_slot() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_class_teacher uuid;
BEGIN
  IF TG_OP = 'UPDATE' AND NEW.school_id <> OLD.school_id THEN RAISE EXCEPTION 'A lesson cannot move to another school.'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.school_periods p WHERE p.id = NEW.period_id AND p.school_id = NEW.school_id AND NOT p.is_break) THEN
    RAISE EXCEPTION 'Choose a lesson period of this school.';
  END IF;
  SELECT c.teacher_id INTO v_class_teacher FROM public.classes c WHERE c.id = NEW.class_id;
  IF v_class_teacher IS NULL OR NOT public.is_school_staff(NEW.school_id, v_class_teacher) THEN
    RAISE EXCEPTION 'This class does not belong to your school.';
  END IF;
  IF NOT public.is_school_staff(NEW.school_id, NEW.teacher_id) THEN
    RAISE EXCEPTION 'The teacher must be on your school staff.';
  END IF;
  NEW.subject := btrim(NEW.subject); NEW.room := btrim(NEW.room); NEW.updated_at := now();
  RETURN NEW;
END $$;
CREATE TRIGGER validate_timetable_slot BEFORE INSERT OR UPDATE ON public.school_timetable_slots FOR EACH ROW EXECUTE FUNCTION public.validate_timetable_slot();

CREATE OR REPLACE FUNCTION public.validate_school_substitution() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE s public.school_timetable_slots%ROWTYPE;
BEGIN
  SELECT * INTO s FROM public.school_timetable_slots WHERE id = NEW.slot_id;
  IF NOT FOUND OR s.school_id <> NEW.school_id THEN RAISE EXCEPTION 'Choose a lesson of this school.'; END IF;
  IF extract(isodow FROM NEW.lesson_date)::int <> s.day_of_week THEN RAISE EXCEPTION 'SUB_WRONG_DAY: This lesson is not taught on that day.'; END IF;
  NEW.room := btrim(NEW.room); NEW.note := btrim(NEW.note);
  IF NEW.cancelled THEN NEW.substitute_teacher_id := NULL; NEW.room := ''; END IF;
  IF NOT NEW.cancelled AND NEW.substitute_teacher_id IS NULL AND NEW.room = '' THEN
    RAISE EXCEPTION 'SUB_EMPTY: Choose a cover teacher, a different room, or cancel the lesson.';
  END IF;
  IF NEW.substitute_teacher_id IS NOT NULL THEN
    IF NEW.substitute_teacher_id = s.teacher_id THEN RAISE EXCEPTION 'SUB_SAME: Choose a different teacher from the usual one.'; END IF;
    IF NOT public.is_school_staff(NEW.school_id, NEW.substitute_teacher_id) THEN RAISE EXCEPTION 'The cover teacher must be on your school staff.'; END IF;
    IF EXISTS (SELECT 1 FROM public.school_timetable_slots o
               WHERE o.teacher_id = NEW.substitute_teacher_id AND o.day_of_week = s.day_of_week AND o.period_id = s.period_id
                 AND NOT EXISTS (SELECT 1 FROM public.school_substitutions x WHERE x.slot_id = o.id AND x.lesson_date = NEW.lesson_date AND (x.cancelled OR x.substitute_teacher_id IS NOT NULL)))
       OR EXISTS (SELECT 1 FROM public.school_substitutions x JOIN public.school_timetable_slots o ON o.id = x.slot_id
               WHERE x.substitute_teacher_id = NEW.substitute_teacher_id AND x.lesson_date = NEW.lesson_date AND o.period_id = s.period_id AND x.id <> NEW.id) THEN
      RAISE EXCEPTION 'SUB_BUSY: That teacher already has a lesson in this period.';
    END IF;
  END IF;
  IF NEW.room <> '' AND (
       EXISTS (SELECT 1 FROM public.school_timetable_slots o
               WHERE o.school_id = NEW.school_id AND o.id <> s.id AND o.day_of_week = s.day_of_week AND o.period_id = s.period_id AND lower(o.room) = lower(NEW.room)
                 AND NOT EXISTS (SELECT 1 FROM public.school_substitutions x WHERE x.slot_id = o.id AND x.lesson_date = NEW.lesson_date AND (x.cancelled OR x.room <> '')))
       OR EXISTS (SELECT 1 FROM public.school_substitutions x JOIN public.school_timetable_slots o ON o.id = x.slot_id
               WHERE x.school_id = NEW.school_id AND x.lesson_date = NEW.lesson_date AND o.period_id = s.period_id AND lower(x.room) = lower(NEW.room) AND x.id <> NEW.id)) THEN
    RAISE EXCEPTION 'SUB_ROOM: That room is already in use in this period.';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER validate_school_substitution BEFORE INSERT OR UPDATE ON public.school_substitutions FOR EACH ROW EXECUTE FUNCTION public.validate_school_substitution();

CREATE OR REPLACE FUNCTION public.notify_school_substitution() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE s public.school_timetable_slots%ROWTYPE; v_class text; v_period text; v_what text; v_msg text;
BEGIN
  SELECT * INTO s FROM public.school_timetable_slots WHERE id = NEW.slot_id;
  SELECT c.name INTO v_class FROM public.classes c WHERE c.id = s.class_id;
  SELECT p.label || ' ' || to_char(p.start_time, 'HH24:MI') INTO v_period FROM public.school_periods p WHERE p.id = s.period_id;
  v_what := CASE WHEN NEW.cancelled THEN 'Lesson cancelled' WHEN NEW.substitute_teacher_id IS NOT NULL THEN 'Cover teacher' ELSE 'Room change' END;
  v_msg := s.subject || ' · ' || coalesce(v_class, 'Class') || ' · ' || to_char(NEW.lesson_date, 'Dy DD Mon') || ' · ' || coalesce(v_period, '')
           || CASE WHEN NEW.room <> '' THEN ' · Room ' || NEW.room ELSE '' END;
  INSERT INTO public.notifications (user_id, type, title, message, link)
  SELECT u, 'timetable_change', t, v_msg, '/dashboard' FROM (
    SELECT s.teacher_id AS u, 'Timetable change: ' || v_what AS t
    UNION SELECT NEW.substitute_teacher_id, 'You are covering a lesson' WHERE NEW.substitute_teacher_id IS NOT NULL
    UNION SELECT e.student_id, 'Timetable change: ' || v_what FROM public.class_enrollments e WHERE e.class_id = s.class_id AND e.status = 'active'
  ) r WHERE u IS NOT NULL AND u <> NEW.created_by;
  RETURN NEW;
END $$;
CREATE TRIGGER notify_school_substitution AFTER INSERT ON public.school_substitutions FOR EACH ROW EXECUTE FUNCTION public.notify_school_substitution();

REVOKE EXECUTE ON FUNCTION public.validate_school_period(), public.validate_timetable_slot(), public.validate_school_substitution(), public.notify_school_substitution() FROM public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.school_timetable_setup(_school_id uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.schools s WHERE s.id = _school_id AND s.owner_id = auth.uid()) THEN RAISE EXCEPTION 'Not your school'; END IF;
  RETURN jsonb_build_object(
    'staff', coalesce((SELECT jsonb_agg(jsonb_build_object('id', x.id, 'name', x.name) ORDER BY x.name, x.id) FROM (
        SELECT u.id, coalesce(nullif(p.full_name, ''), 'Teacher') AS name FROM (
          SELECT m.user_id AS id FROM public.school_members m WHERE m.school_id = _school_id AND m.member_role = 'teacher'
          UNION SELECT s.owner_id FROM public.schools s WHERE s.id = _school_id) u
        LEFT JOIN public.profiles p ON p.id = u.id LIMIT 500) x), '[]'::jsonb),
    'classes', coalesce((SELECT jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name, 'grade', c.grade, 'subject', c.subject, 'room', c.room, 'teacher_id', c.teacher_id) ORDER BY c.name, c.id) FROM (
        SELECT c.* FROM public.classes c WHERE NOT coalesce(c.archived, false) AND public.is_school_staff(_school_id, c.teacher_id) ORDER BY c.name LIMIT 500) c), '[]'::jsonb));
END $$;
REVOKE EXECUTE ON FUNCTION public.school_timetable_setup(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.school_timetable_setup(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.my_school_timetable(_week_start date)
RETURNS TABLE(slot_id uuid, lesson_date date, period_label text, start_time time, end_time time, class_name text, subject text, teacher_name text, room text, change text, cover_name text, note text, mine text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT s.id, d.lesson_date, p.label, p.start_time, p.end_time, c.name, s.subject,
    coalesce(nullif(t.full_name, ''), 'Teacher'),
    CASE WHEN x.room <> '' THEN x.room ELSE s.room END,
    CASE WHEN x.id IS NULL THEN 'none' WHEN x.cancelled THEN 'cancelled' WHEN x.substitute_teacher_id IS NOT NULL THEN 'cover' ELSE 'room' END,
    CASE WHEN x.substitute_teacher_id IS NOT NULL THEN coalesce(nullif(st.full_name, ''), 'Teacher') END,
    coalesce(x.note, ''),
    CASE WHEN x.substitute_teacher_id = (select auth.uid()) THEN 'cover' WHEN s.teacher_id = (select auth.uid()) THEN 'teach' ELSE 'learn' END
  FROM (SELECT g::date AS lesson_date, extract(isodow FROM g)::int AS dow FROM generate_series(_week_start::timestamp, _week_start::timestamp + interval '6 days', interval '1 day') g) d
  JOIN public.school_timetable_slots s ON s.day_of_week = d.dow
  JOIN public.school_periods p ON p.id = s.period_id
  JOIN public.classes c ON c.id = s.class_id
  LEFT JOIN public.school_substitutions x ON x.slot_id = s.id AND x.lesson_date = d.lesson_date
  LEFT JOIN public.profiles t ON t.id = s.teacher_id
  LEFT JOIN public.profiles st ON st.id = x.substitute_teacher_id
  WHERE s.teacher_id = (select auth.uid()) OR x.substitute_teacher_id = (select auth.uid())
     OR EXISTS (SELECT 1 FROM public.class_enrollments e WHERE e.class_id = s.class_id AND e.student_id = (select auth.uid()) AND e.status = 'active')
  ORDER BY d.lesson_date, p.start_time, s.id
$$;
REVOKE EXECUTE ON FUNCTION public.my_school_timetable(date) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.my_school_timetable(date) TO authenticated, service_role;