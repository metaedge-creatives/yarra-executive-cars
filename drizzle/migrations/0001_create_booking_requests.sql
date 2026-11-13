CREATE TABLE public.booking_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 created_at timestamptz NOT NULL DEFAULT now(),
 status text NOT NULL DEFAULT 'requested',
 name text NOT NULL,
 email text NOT NULL,
 phone text NOT NULL,
 details jsonb NOT NULL
);
GRANT ALL ON public.booking_requests TO service_role;
REVOKE ALL ON public.booking_requests FROM anon, authenticated;
ALTER TABLE public.booking_requests ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.booking_requests IS 'Private validated booking requests. Inserted by a dedicated public server function. No visitor read access. Requests are not confirmed reservations.';