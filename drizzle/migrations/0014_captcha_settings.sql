CREATE TABLE public.captcha_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  provider text NOT NULL DEFAULT 'none' CHECK (provider IN ('none','turnstile','recaptcha')),
  turnstile_site_key text NOT NULL DEFAULT '',
  recaptcha_site_key text NOT NULL DEFAULT '',
  forms jsonb NOT NULL DEFAULT '{"contact":true,"footer":true,"booking":true,"book_now":true,"chat":true}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.captcha_settings TO anon, authenticated;
GRANT INSERT, UPDATE ON public.captcha_settings TO authenticated;
GRANT ALL ON public.captcha_settings TO service_role;
ALTER TABLE public.captcha_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY public_read ON public.captcha_settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY owner_write ON public.captcha_settings FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
INSERT INTO public.captcha_settings (id) VALUES (1);