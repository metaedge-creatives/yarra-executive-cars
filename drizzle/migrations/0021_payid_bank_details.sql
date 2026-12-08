ALTER TABLE public.company_settings
  ADD COLUMN IF NOT EXISTS payid text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS payid_name text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS bank_account_name text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS bank_bsb text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS bank_account_number text NOT NULL DEFAULT '';