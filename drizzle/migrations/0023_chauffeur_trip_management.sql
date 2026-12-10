CREATE TABLE public.driver_accounts (chauffeur_id uuid PRIMARY KEY REFERENCES public.chauffeurs(id) ON DELETE CASCADE, user_id uuid NOT NULL UNIQUE, email text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.driver_accounts TO authenticated; GRANT ALL ON public.driver_accounts TO service_role;
ALTER TABLE public.driver_accounts ENABLE ROW LEVEL SECURITY;
CREATE POLICY driver_accounts_read ON public.driver_accounts FOR SELECT TO authenticated USING (user_id=(select auth.uid()) OR (select public.has_module((select auth.uid()),'fleet')));
CREATE TABLE public.booking_trips (booking_id uuid PRIMARY KEY REFERENCES public.bookings(id) ON DELETE CASCADE, status text NOT NULL DEFAULT 'unassigned' CHECK(status IN ('unassigned','assigned','on_the_way','arrived','on_board','completed','no_show')), driver_earning numeric(12,2) CHECK(driver_earning BETWEEN 0 AND 100000), latitude double precision, longitude double precision, accuracy double precision, location_at timestamptz, updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.booking_trips TO authenticated; GRANT ALL ON public.booking_trips TO service_role;
ALTER TABLE public.booking_trips ENABLE ROW LEVEL SECURITY;
CREATE POLICY booking_trips_read ON public.booking_trips FOR SELECT TO authenticated USING ((select public.has_module((select auth.uid()),'bookings')) OR (select public.has_module((select auth.uid()),'fleet')) OR booking_id IN (SELECT b.id FROM public.bookings b JOIN public.driver_accounts d ON d.chauffeur_id=b.chauffeur_id WHERE d.user_id=(select auth.uid())));
CREATE TABLE public.trip_access (booking_id uuid PRIMARY KEY REFERENCES public.bookings(id) ON DELETE CASCADE, driver_token uuid NOT NULL DEFAULT gen_random_uuid() UNIQUE, customer_token uuid NOT NULL DEFAULT gen_random_uuid() UNIQUE);
GRANT ALL ON public.trip_access TO service_role; ALTER TABLE public.trip_access ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.trip_events (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), booking_id uuid NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE, status text NOT NULL, actor text NOT NULL CHECK(actor IN ('Chauffeur','Yarra team')), note text NOT NULL DEFAULT '', waiting_minutes integer CHECK(waiting_minutes BETWEEN 0 AND 600), created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.trip_events TO authenticated; GRANT ALL ON public.trip_events TO service_role; ALTER TABLE public.trip_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY trip_events_staff_read ON public.trip_events FOR SELECT TO authenticated USING ((select public.has_module((select auth.uid()),'bookings')) OR (select public.has_module((select auth.uid()),'fleet')));
CREATE INDEX trip_events_booking_time ON public.trip_events(booking_id,created_at DESC);
CREATE INDEX IF NOT EXISTS bookings_chauffeur_trip_idx ON public.bookings(chauffeur_id,pickup_date);
CREATE OR REPLACE FUNCTION public.sync_booking_trip() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 INSERT INTO public.booking_trips(booking_id,status) VALUES(NEW.id,CASE WHEN NEW.chauffeur_id IS NULL THEN 'unassigned' ELSE 'assigned' END) ON CONFLICT(booking_id) DO NOTHING;
 INSERT INTO public.trip_access(booking_id) VALUES(NEW.id) ON CONFLICT(booking_id) DO NOTHING;
 IF TG_OP='UPDATE' THEN
  IF NEW.chauffeur_id IS DISTINCT FROM OLD.chauffeur_id THEN
   UPDATE public.trip_access SET driver_token=gen_random_uuid() WHERE booking_id=NEW.id;
   UPDATE public.booking_trips SET status=CASE WHEN status IN ('completed','no_show') THEN status WHEN NEW.chauffeur_id IS NULL THEN 'unassigned' ELSE 'assigned' END,latitude=NULL,longitude=NULL,accuracy=NULL,location_at=NULL,updated_at=now() WHERE booking_id=NEW.id;
   INSERT INTO public.trip_events(booking_id,status,actor,note) VALUES(NEW.id,CASE WHEN NEW.chauffeur_id IS NULL THEN 'unassigned' ELSE 'assigned' END,'Yarra team','Chauffeur assignment changed');
  END IF;
 END IF;
 IF NEW.status='cancelled' THEN UPDATE public.booking_trips SET latitude=NULL,longitude=NULL,accuracy=NULL,location_at=NULL WHERE booking_id=NEW.id; END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.sync_booking_trip() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER booking_trip_sync AFTER INSERT OR UPDATE OF chauffeur_id,status ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.sync_booking_trip();
INSERT INTO public.booking_trips(booking_id,status) SELECT id,CASE WHEN status='completed' THEN 'completed' WHEN chauffeur_id IS NULL THEN 'unassigned' ELSE 'assigned' END FROM public.bookings;
INSERT INTO public.trip_access(booking_id) SELECT id FROM public.bookings;
CREATE OR REPLACE FUNCTION public.trip_progress(_booking_id uuid,_status text,_actor text,_note text DEFAULT '',_waiting integer DEFAULT NULL) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE t public.booking_trips; b public.bookings; ranks text[] := ARRAY['unassigned','assigned','on_the_way','arrived','on_board','completed'];
BEGIN
 SELECT * INTO b FROM public.bookings WHERE id=_booking_id FOR UPDATE; SELECT * INTO t FROM public.booking_trips WHERE booking_id=_booking_id FOR UPDATE;
 IF b.id IS NULL OR t.booking_id IS NULL OR b.status='cancelled' OR b.chauffeur_id IS NULL OR t.status IN ('completed','no_show') THEN RAISE EXCEPTION 'This trip is not actionable'; END IF;
 IF _actor NOT IN ('Chauffeur','Yarra team') OR _status NOT IN ('on_the_way','arrived','on_board','completed','no_show') THEN RAISE EXCEPTION 'Invalid trip update'; END IF;
 IF length(_note)>500 OR (_waiting IS NOT NULL AND (_waiting<0 OR _waiting>600)) THEN RAISE EXCEPTION 'Invalid note or waiting time'; END IF;
 IF _status='no_show' THEN
  IF t.status NOT IN ('assigned','on_the_way','arrived') OR length(trim(_note))<3 THEN RAISE EXCEPTION 'No-show requires an explanation before the passenger is on board'; END IF;
 ELSE
  IF array_position(ranks,_status)<=array_position(ranks,t.status) THEN RAISE EXCEPTION 'Trip progress must move forward'; END IF;
 END IF;
 UPDATE public.booking_trips SET status=_status,updated_at=now(),latitude=CASE WHEN _status IN ('completed','no_show') THEN NULL ELSE latitude END,longitude=CASE WHEN _status IN ('completed','no_show') THEN NULL ELSE longitude END,accuracy=CASE WHEN _status IN ('completed','no_show') THEN NULL ELSE accuracy END,location_at=CASE WHEN _status IN ('completed','no_show') THEN NULL ELSE location_at END WHERE booking_id=_booking_id;
 INSERT INTO public.trip_events(booking_id,status,actor,note,waiting_minutes) VALUES(_booking_id,_status,_actor,trim(_note),CASE WHEN _status='no_show' THEN _waiting ELSE NULL END);
END $$;
REVOKE ALL ON FUNCTION public.trip_progress(uuid,text,text,text,integer) FROM PUBLIC,anon,authenticated; GRANT EXECUTE ON FUNCTION public.trip_progress(uuid,text,text,text,integer) TO service_role;
CREATE OR REPLACE FUNCTION public.trip_location(_booking_id uuid,_lat double precision DEFAULT NULL,_lng double precision DEFAULT NULL,_accuracy double precision DEFAULT NULL) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE t public.booking_trips; b public.bookings;
BEGIN
 SELECT * INTO b FROM public.bookings WHERE id=_booking_id FOR UPDATE; SELECT * INTO t FROM public.booking_trips WHERE booking_id=_booking_id FOR UPDATE;
 IF b.id IS NULL OR b.status='cancelled' OR b.chauffeur_id IS NULL OR t.status NOT IN ('on_the_way','arrived','on_board') THEN RAISE EXCEPTION 'Location sharing is unavailable for this trip'; END IF;
 IF _lat IS NULL AND _lng IS NULL THEN UPDATE public.booking_trips SET latitude=NULL,longitude=NULL,accuracy=NULL,location_at=NULL WHERE booking_id=_booking_id; RETURN; END IF;
 IF _lat IS NULL OR _lng IS NULL OR NOT(_lat BETWEEN -90 AND 90) OR NOT(_lng BETWEEN -180 AND 180) OR (_accuracy IS NOT NULL AND NOT(_accuracy BETWEEN 0 AND 100000)) THEN RAISE EXCEPTION 'Invalid location'; END IF;
 IF t.location_at IS NOT NULL AND t.location_at>now()-interval '15 seconds' THEN RETURN; END IF;
 UPDATE public.booking_trips SET latitude=_lat,longitude=_lng,accuracy=_accuracy,location_at=now() WHERE booking_id=_booking_id;
END $$;
REVOKE ALL ON FUNCTION public.trip_location(uuid,double precision,double precision,double precision) FROM PUBLIC,anon,authenticated; GRANT EXECUTE ON FUNCTION public.trip_location(uuid,double precision,double precision,double precision) TO service_role;
CREATE OR REPLACE FUNCTION public.driver_availability(_user_id uuid,_status text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE c public.chauffeurs;
BEGIN
 SELECT ch.* INTO c FROM public.chauffeurs ch JOIN public.driver_accounts d ON d.chauffeur_id=ch.id WHERE d.user_id=_user_id FOR UPDATE OF ch;
 IF c.id IS NULL OR c.status IN ('unavailable','on leave','out of service') THEN RAISE EXCEPTION 'The office has placed your availability on hold'; END IF;
 IF _status NOT IN ('available','off duty') THEN RAISE EXCEPTION 'Invalid availability'; END IF;
 UPDATE public.chauffeurs SET status=_status WHERE id=c.id;
END $$;
REVOKE ALL ON FUNCTION public.driver_availability(uuid,text) FROM PUBLIC,anon,authenticated; GRANT EXECUTE ON FUNCTION public.driver_availability(uuid,text) TO service_role;