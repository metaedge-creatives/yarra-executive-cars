CREATE SEQUENCE IF NOT EXISTS public.booking_number_seq START 100001;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS booking_number text;
UPDATE public.bookings SET booking_number = 'YEC-' || nextval('public.booking_number_seq') WHERE booking_number IS NULL;
ALTER TABLE public.bookings ALTER COLUMN booking_number SET DEFAULT 'YEC-' || nextval('public.booking_number_seq');
ALTER TABLE public.bookings ALTER COLUMN booking_number SET NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS bookings_booking_number_key ON public.bookings(booking_number);
GRANT USAGE ON SEQUENCE public.booking_number_seq TO authenticated, service_role;