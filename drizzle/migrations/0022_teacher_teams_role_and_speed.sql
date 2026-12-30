CREATE OR REPLACE FUNCTION public.is_teaching_account(_user uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = _user AND role IN ('teacher','institution'));
$$;
REVOKE ALL ON FUNCTION public.is_teaching_account(uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.create_teacher_team(_name text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_user uuid := auth.uid(); v_team uuid; v_code text; v_try int := 0;
  v_chars constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
BEGIN
  IF v_user IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  IF NOT public.is_teaching_account(v_user) THEN RAISE EXCEPTION 'TEAM_TEACHERS_ONLY'; END IF;
  IF char_length(btrim(COALESCE(_name,''))) NOT BETWEEN 2 AND 80 THEN RAISE EXCEPTION 'TEAM_NAME'; END IF;
  IF (SELECT count(*) FROM public.teacher_teams WHERE owner_id = v_user) >= 10 THEN RAISE EXCEPTION 'TEAM_LIMIT'; END IF;
  LOOP
    v_code := (SELECT string_agg(substr(v_chars, 1 + (get_byte(extensions.gen_random_bytes(1),0) % 32), 1), '') FROM generate_series(1,6));
    BEGIN
      INSERT INTO public.teacher_teams(name, owner_id, join_code) VALUES (btrim(_name), v_user, v_code) RETURNING id INTO v_team;
      EXIT;
    EXCEPTION WHEN unique_violation THEN
      v_try := v_try + 1; IF v_try > 5 THEN RAISE; END IF;
    END;
  END LOOP;
  INSERT INTO public.teacher_team_members(team_id, user_id, display_name) VALUES (v_team, v_user, public.team_teacher_name(v_user));
  RETURN v_team;
END; $$;

CREATE OR REPLACE FUNCTION public.join_teacher_team(_code text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_user uuid := auth.uid(); v_team uuid;
BEGIN
  IF v_user IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  IF NOT public.is_teaching_account(v_user) THEN RAISE EXCEPTION 'TEAM_TEACHERS_ONLY'; END IF;
  SELECT id INTO v_team FROM public.teacher_teams WHERE join_code = upper(btrim(COALESCE(_code,''))) FOR UPDATE;
  IF v_team IS NULL THEN RAISE EXCEPTION 'TEAM_CODE'; END IF;
  IF EXISTS (SELECT 1 FROM public.teacher_team_members WHERE team_id = v_team AND user_id = v_user) THEN RETURN v_team; END IF;
  IF (SELECT count(*) FROM public.teacher_team_members WHERE team_id = v_team) >= 60 THEN RAISE EXCEPTION 'TEAM_FULL'; END IF;
  INSERT INTO public.teacher_team_members(team_id, user_id, display_name) VALUES (v_team, v_user, public.team_teacher_name(v_user));
  RETURN v_team;
END; $$;

ALTER POLICY "Owner deletes team" ON public.teacher_teams USING (owner_id = (select auth.uid()));
ALTER POLICY "Leave or owner removes" ON public.teacher_team_members
  USING ((user_id = (select auth.uid()) AND NOT public.owns_team(team_id)) OR (public.owns_team(team_id) AND user_id <> (select auth.uid())));
ALTER POLICY "Members share own documents" ON public.teacher_team_documents
  WITH CHECK (shared_by = (select auth.uid()) AND public.is_team_member(team_id));
ALTER POLICY "Sharer or owner removes document" ON public.teacher_team_documents
  USING (shared_by = (select auth.uid()) OR public.owns_team(team_id));