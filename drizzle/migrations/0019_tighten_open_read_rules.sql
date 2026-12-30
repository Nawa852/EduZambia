-- contribution votes: own rows only, totals through a function
DROP POLICY "Anyone can read votes" ON public.contribution_votes;
CREATE POLICY "Users read own votes" ON public.contribution_votes FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE OR REPLACE FUNCTION public.contribution_vote_counts(_ids uuid[]) RETURNS TABLE(contribution_id uuid, votes integer)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT v.contribution_id, count(*)::int
  FROM public.contribution_votes v JOIN public.community_contributions c ON c.id = v.contribution_id
  WHERE v.contribution_id = ANY(_ids[1:200]) AND (c.status = 'published' OR c.user_id = (select auth.uid()))
  GROUP BY v.contribution_id
$$;
REVOKE EXECUTE ON FUNCTION public.contribution_vote_counts(uuid[]) FROM public;
GRANT EXECUTE ON FUNCTION public.contribution_vote_counts(uuid[]) TO anon, authenticated, service_role;

-- retired social reactions: the existing own-rows policy already covers reading
DROP POLICY "Reactions viewable by authenticated" ON public.social_reactions;

DROP POLICY "Anyone can view reviews" ON public.course_reviews;
CREATE POLICY "Users read own reviews" ON public.course_reviews FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

DROP POLICY "Directory viewable by authenticated" ON public.mentors_directory;
CREATE POLICY "Owners read directory entry" ON public.mentors_directory FOR SELECT TO authenticated USING (created_by = (select auth.uid()) OR user_id = (select auth.uid()));

DROP POLICY "Authenticated users view partnerships" ON public.ngo_partnerships;
CREATE POLICY "Owners read partnerships" ON public.ngo_partnerships FOR SELECT TO authenticated USING (created_by = (select auth.uid()));

-- feature flags: staff keep full access through their existing policy; the app reads settings through a function
DROP POLICY "flags readable" ON public.feature_flags;
CREATE OR REPLACE FUNCTION public.get_feature_flags() RETURNS TABLE(key text, enabled boolean, rollout_percentage integer, allowed_roles text[])
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT f.key, f.enabled, f.rollout_percentage, f.allowed_roles::text[] FROM public.feature_flags f ORDER BY f.key LIMIT 500
$$;
REVOKE EXECUTE ON FUNCTION public.get_feature_flags() FROM public;
GRANT EXECUTE ON FUNCTION public.get_feature_flags() TO anon, authenticated, service_role;

-- shared library files: own, shared by their owner, or platform admin
DROP POLICY "Shared library readable by signed-in users" ON storage.objects;
CREATE POLICY "Shared library readable by owner or when shared" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'shared-library' AND (
  (storage.foldername(name))[1] = (select auth.uid())::text
  OR EXISTS (SELECT 1 FROM public.resource_repository r WHERE r.bucket = 'shared-library' AND r.storage_path = objects.name AND r.is_public = true)
  OR (select public.is_platform_admin((select auth.uid())))
));