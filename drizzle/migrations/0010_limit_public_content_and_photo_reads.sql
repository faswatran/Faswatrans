DROP POLICY IF EXISTS "Anyone can read site content" ON public.site_content;

CREATE POLICY "Public page content only" ON public.site_content
FOR SELECT TO anon, authenticated
USING (split_part(key, '.', 1) IN ('home', 'services', 'about', 'booking', 'track', 'investor', 'contact'));

DROP POLICY IF EXISTS "Published news photo reads" ON storage.objects;