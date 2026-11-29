CREATE OR REPLACE FUNCTION public.teacher_owns_class(_class_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT EXISTS (SELECT 1 FROM public.classes c WHERE c.id = _class_id AND c.teacher_id = (select auth.uid())) $$;
REVOKE EXECUTE ON FUNCTION public.teacher_owns_class(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.teacher_owns_class(uuid) TO authenticated, service_role;
DROP POLICY "Teachers manage enrollments in their classes" ON public.class_enrollments;
DROP POLICY "Students view own enrollments" ON public.class_enrollments;
CREATE POLICY "Owners and teachers read class enrollments" ON public.class_enrollments FOR SELECT TO authenticated USING (student_id = (select auth.uid()) OR public.teacher_owns_class(class_id));
CREATE POLICY "Teachers insert class enrollments" ON public.class_enrollments FOR INSERT TO authenticated WITH CHECK (public.teacher_owns_class(class_id));
CREATE POLICY "Teachers update class enrollments" ON public.class_enrollments FOR UPDATE TO authenticated USING (public.teacher_owns_class(class_id)) WITH CHECK (public.teacher_owns_class(class_id));
CREATE POLICY "Teachers delete class enrollments" ON public.class_enrollments FOR DELETE TO authenticated USING (public.teacher_owns_class(class_id));
CREATE OR REPLACE FUNCTION public.get_teacher_guardian_recipients(_student_id uuid)
RETURNS uuid[] LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.class_enrollments ce JOIN public.classes c ON c.id = ce.class_id
    WHERE ce.student_id = _student_id AND ce.status = 'active' AND c.teacher_id = auth.uid()
  ) THEN RAISE EXCEPTION 'You do not teach this learner'; END IF;
  RETURN ARRAY(SELECT DISTINCT guardian_id FROM public.guardian_links WHERE student_id = _student_id AND guardian_id IS NOT NULL AND status IN ('active','accepted'));
END $$;
REVOKE EXECUTE ON FUNCTION public.get_teacher_guardian_recipients(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_teacher_guardian_recipients(uuid) TO authenticated, service_role;