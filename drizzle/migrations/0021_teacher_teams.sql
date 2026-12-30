CREATE TABLE public.teacher_teams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 2 AND 80),
  owner_id uuid NOT NULL,
  join_code text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX teacher_teams_owner_idx ON public.teacher_teams(owner_id);

CREATE TABLE public.teacher_team_members (
  team_id uuid NOT NULL REFERENCES public.teacher_teams(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  display_name text NOT NULL DEFAULT 'Teacher',
  joined_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (team_id, user_id)
);
CREATE INDEX teacher_team_members_user_idx ON public.teacher_team_members(user_id);

CREATE TABLE public.teacher_team_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id uuid NOT NULL REFERENCES public.teacher_teams(id) ON DELETE CASCADE,
  shared_by uuid NOT NULL,
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
  kind text NOT NULL CHECK (kind IN ('lesson-plan','scheme','forecast','record','assessment','notes','activities','pictures','content-map','analysis-grid','work-plan')),
  content text NOT NULL CHECK (char_length(content) BETWEEN 1 AND 400000),
  tags text[] NOT NULL DEFAULT '{}' CHECK (cardinality(tags) <= 20),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX teacher_team_documents_team_idx ON public.teacher_team_documents(team_id, created_at DESC);
CREATE INDEX teacher_team_documents_sharer_idx ON public.teacher_team_documents(shared_by);

GRANT SELECT, DELETE ON public.teacher_teams TO authenticated;
GRANT SELECT, DELETE ON public.teacher_team_members TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.teacher_team_documents TO authenticated;
GRANT ALL ON public.teacher_teams, public.teacher_team_members, public.teacher_team_documents TO service_role;

ALTER TABLE public.teacher_teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_team_documents ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_team_member(_team_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.teacher_team_members WHERE team_id = _team_id AND user_id = auth.uid());
$$;
CREATE OR REPLACE FUNCTION public.owns_team(_team_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.teacher_teams WHERE id = _team_id AND owner_id = auth.uid());
$$;
REVOKE ALL ON FUNCTION public.is_team_member(uuid), public.owns_team(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_team_member(uuid), public.owns_team(uuid) TO authenticated;

CREATE POLICY "Members read their teams" ON public.teacher_teams FOR SELECT TO authenticated USING (public.is_team_member(id));
CREATE POLICY "Owner deletes team" ON public.teacher_teams FOR DELETE TO authenticated USING (owner_id = auth.uid());

CREATE POLICY "Members read team mates" ON public.teacher_team_members FOR SELECT TO authenticated USING (public.is_team_member(team_id));
CREATE POLICY "Leave or owner removes" ON public.teacher_team_members FOR DELETE TO authenticated
  USING ((user_id = auth.uid() AND NOT public.owns_team(team_id)) OR (public.owns_team(team_id) AND user_id <> auth.uid()));

CREATE POLICY "Members read team documents" ON public.teacher_team_documents FOR SELECT TO authenticated USING (public.is_team_member(team_id));
CREATE POLICY "Members share own documents" ON public.teacher_team_documents FOR INSERT TO authenticated
  WITH CHECK (shared_by = auth.uid() AND public.is_team_member(team_id));
CREATE POLICY "Sharer or owner removes document" ON public.teacher_team_documents FOR DELETE TO authenticated
  USING (shared_by = auth.uid() OR public.owns_team(team_id));

CREATE OR REPLACE FUNCTION public.team_teacher_name(_user uuid)
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT COALESCE(NULLIF(btrim(left((SELECT full_name FROM public.profiles WHERE id = _user), 80)), ''), 'Teacher');
$$;
REVOKE ALL ON FUNCTION public.team_teacher_name(uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.create_teacher_team(_name text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_user uuid := auth.uid(); v_team uuid; v_code text; v_try int := 0;
  v_chars constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
BEGIN
  IF v_user IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  IF NOT (public.has_role(v_user,'teacher') OR public.has_role(v_user,'institution')) THEN RAISE EXCEPTION 'TEAM_TEACHERS_ONLY'; END IF;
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
  IF NOT (public.has_role(v_user,'teacher') OR public.has_role(v_user,'institution')) THEN RAISE EXCEPTION 'TEAM_TEACHERS_ONLY'; END IF;
  SELECT id INTO v_team FROM public.teacher_teams WHERE join_code = upper(btrim(COALESCE(_code,''))) FOR UPDATE;
  IF v_team IS NULL THEN RAISE EXCEPTION 'TEAM_CODE'; END IF;
  IF EXISTS (SELECT 1 FROM public.teacher_team_members WHERE team_id = v_team AND user_id = v_user) THEN RETURN v_team; END IF;
  IF (SELECT count(*) FROM public.teacher_team_members WHERE team_id = v_team) >= 60 THEN RAISE EXCEPTION 'TEAM_FULL'; END IF;
  INSERT INTO public.teacher_team_members(team_id, user_id, display_name) VALUES (v_team, v_user, public.team_teacher_name(v_user));
  RETURN v_team;
END; $$;

REVOKE ALL ON FUNCTION public.create_teacher_team(text), public.join_teacher_team(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_teacher_team(text), public.join_teacher_team(text) TO authenticated;