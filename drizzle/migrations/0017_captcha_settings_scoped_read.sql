DROP POLICY IF EXISTS "public_read" ON public.captcha_settings;
CREATE POLICY "public_read_singleton" ON public.captcha_settings FOR SELECT TO anon, authenticated USING (id = 1);