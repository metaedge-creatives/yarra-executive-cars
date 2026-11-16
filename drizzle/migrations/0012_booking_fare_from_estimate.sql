CREATE OR REPLACE FUNCTION public.booking_fare_from_details()
RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $f$
BEGIN
  IF NEW.fare IS NULL AND jsonb_typeof(NEW.details->'estimatedFare')='number' THEN NEW.fare := (NEW.details->>'estimatedFare')::numeric; END IF;
  IF NEW.distance_km IS NULL AND jsonb_typeof(NEW.details->'distanceKm')='number' THEN NEW.distance_km := (NEW.details->>'distanceKm')::numeric; END IF;
  RETURN NEW;
END $f$;
DROP TRIGGER IF EXISTS booking_fare_from_details ON public.bookings;
CREATE TRIGGER booking_fare_from_details BEFORE INSERT OR UPDATE ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.booking_fare_from_details();
CREATE OR REPLACE FUNCTION public.invoice_sets_booking_fare()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $f$
BEGIN
  IF NEW.booking_id IS NOT NULL AND NEW.kind='invoice' AND NEW.status<>'void' THEN UPDATE public.bookings SET fare=NEW.total WHERE id=NEW.booking_id AND fare IS DISTINCT FROM NEW.total; END IF;
  RETURN NEW;
END $f$;
DROP TRIGGER IF EXISTS invoice_sets_booking_fare ON public.invoices;
CREATE TRIGGER invoice_sets_booking_fare AFTER INSERT OR UPDATE OF total, status ON public.invoices FOR EACH ROW EXECUTE FUNCTION public.invoice_sets_booking_fare();
UPDATE public.bookings SET fare=(details->>'estimatedFare')::numeric WHERE fare IS NULL AND jsonb_typeof(details->'estimatedFare')='number';
UPDATE public.bookings b SET fare=i.total FROM public.invoices i WHERE i.booking_id=b.id AND i.kind='invoice' AND i.status<>'void';