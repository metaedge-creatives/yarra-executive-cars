ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS custom_model_surcharge numeric NOT NULL DEFAULT 0,
  ADD CONSTRAINT site_settings_custom_model_surcharge_nonnegative CHECK (custom_model_surcharge >= 0);

ALTER TABLE public.gateway_secrets
  ADD COLUMN IF NOT EXISTS publishable_key text;