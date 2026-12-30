ALTER TABLE public.school_events ADD COLUMN school_id uuid REFERENCES public.schools(id) ON DELETE CASCADE;
CREATE INDEX school_events_school_date_idx ON public.school_events (school_id, event_date);
DROP POLICY "Users can insert school events" ON public.school_events;
CREATE POLICY "Users can insert school events" ON public.school_events FOR INSERT TO authenticated WITH CHECK (created_by = (select auth.uid()) AND (school_id IS NULL OR EXISTS (SELECT 1 FROM public.schools s WHERE s.id = school_id AND s.owner_id = (select auth.uid()))));

CREATE OR REPLACE FUNCTION public.school_attendance_report(_school_id uuid, _from date, _to date)
RETURNS TABLE(class_id uuid, class_name text, teacher_name text, learners integer, present integer, late integer, absent integer, excused integer)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.schools s WHERE s.id = _school_id AND s.owner_id = auth.uid()) THEN RAISE EXCEPTION 'Not your school'; END IF;
  IF _from IS NULL OR _to IS NULL OR _to < _from OR _to - _from > 366 THEN RAISE EXCEPTION 'Choose a date range of up to one year'; END IF;
  RETURN QUERY
  SELECT c.id, c.name, COALESCE(p.full_name, 'Teacher'),
    (SELECT count(*)::int FROM public.class_register_students r WHERE r.class_id = c.id AND r.active),
    COALESCE(t.present, 0), COALESCE(t.late, 0), COALESCE(t.absent, 0), COALESCE(t.excused, 0)
  FROM public.classes c
  JOIN public.school_members m ON m.user_id = c.teacher_id AND m.school_id = _school_id AND m.member_role = 'teacher'
  LEFT JOIN public.profiles p ON p.id = c.teacher_id
  LEFT JOIN LATERAL (
    SELECT count(*) FILTER (WHERE a.status = 'present')::int AS present, count(*) FILTER (WHERE a.status = 'late')::int AS late,
           count(*) FILTER (WHERE a.status = 'absent')::int AS absent, count(*) FILTER (WHERE a.status = 'excused')::int AS excused
    FROM public.class_register_attendance a JOIN public.class_register_students r ON r.id = a.register_student_id
    WHERE r.class_id = c.id AND a.date BETWEEN _from AND _to
  ) t ON true
  WHERE c.archived = false
  ORDER BY c.name, c.id LIMIT 300;
END $$;
REVOKE EXECUTE ON FUNCTION public.school_attendance_report(uuid, date, date) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.school_attendance_report(uuid, date, date) TO authenticated;