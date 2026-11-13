CREATE TABLE public.contact_submissions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 created_at timestamptz NOT NULL DEFAULT now(),
 name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
 email text NOT NULL CHECK (char_length(email) BETWEEN 3 AND 255),
 phone text NOT NULL DEFAULT '' CHECK (char_length(phone) <= 30),
 enquiry_type text NOT NULL CHECK (enquiry_type IN ('Journey enquiry','Corporate travel','General enquiry')),
 message text NOT NULL CHECK (char_length(message) BETWEEN 10 AND 2000)
);
GRANT ALL ON public.contact_submissions TO service_role;
REVOKE ALL ON public.contact_submissions FROM anon, authenticated;
ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.contact_submissions IS 'Private contact enquiries. Public form inserts only through a validated server function. No visitor read access.';