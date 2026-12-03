ALTER TABLE public.investors
  ADD COLUMN is_published boolean NOT NULL DEFAULT true;

ALTER TABLE public.investors
  ALTER COLUMN is_published SET DEFAULT false;

DROP POLICY IF EXISTS "Anyone can read investors" ON public.investors;

CREATE POLICY "Public can read published investors" ON public.investors
FOR SELECT TO anon, authenticated
USING (is_published = true);