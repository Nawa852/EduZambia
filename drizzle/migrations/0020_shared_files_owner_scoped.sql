DROP POLICY "Signed-in users read community-shared uploads" ON storage.objects;
DROP POLICY "Signed-in users listen to stored audiobooks" ON storage.objects;
DROP POLICY "Shared library readable by owner or when shared" ON storage.objects;
CREATE POLICY "Library owners read their own files" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'shared-library' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY "Book owners read their own files" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'silozi-books' AND owner_id = (select auth.uid())::text);