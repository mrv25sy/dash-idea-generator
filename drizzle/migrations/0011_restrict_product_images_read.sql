DROP POLICY IF EXISTS "public view product images" ON storage.objects;
DROP POLICY IF EXISTS "read product images" ON storage.objects;
CREATE POLICY "admin read product images" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'product-images' AND (select public.has_role((select auth.uid()), 'admin'::public.app_role)));