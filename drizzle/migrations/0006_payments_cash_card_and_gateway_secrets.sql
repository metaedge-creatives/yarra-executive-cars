CREATE TABLE public.gateway_secrets (
  provider text PRIMARY KEY,
  secret_key text,
  webhook_secret text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.gateway_secrets TO service_role;
ALTER TABLE public.gateway_secrets ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.payment_links ALTER COLUMN invoice_id DROP NOT NULL;
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS booking_id uuid;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS payment_method text;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS payment_status text NOT NULL DEFAULT 'unpaid';