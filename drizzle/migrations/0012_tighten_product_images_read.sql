DROP POLICY IF EXISTS "public view product images" ON storage.objects;
DROP POLICY IF EXISTS "read product images" ON storage.objects;
CREATE POLICY "read store images" ON storage.objects FOR SELECT TO anon, authenticated
USING (bucket_id = 'product-images' AND coalesce((storage.foldername(name))[1], '') <> 'avatars');
CREATE POLICY "admin read all product images" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'product-images' AND (select public.has_role((select auth.uid()), 'admin')));