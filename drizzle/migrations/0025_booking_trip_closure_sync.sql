CREATE OR REPLACE FUNCTION public.sync_booking_trip() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE prior_status text;
BEGIN
 INSERT INTO public.booking_trips(booking_id,status) VALUES(NEW.id,CASE WHEN NEW.status='completed' THEN 'completed' WHEN NEW.chauffeur_id IS NULL THEN 'unassigned' ELSE 'assigned' END) ON CONFLICT(booking_id) DO NOTHING;
 INSERT INTO public.trip_access(booking_id) VALUES(NEW.id) ON CONFLICT(booking_id) DO NOTHING;
 IF TG_OP='UPDATE' THEN
  IF NEW.chauffeur_id IS DISTINCT FROM OLD.chauffeur_id THEN
   UPDATE public.trip_access SET driver_token=gen_random_uuid() WHERE booking_id=NEW.id;
   UPDATE public.booking_trips SET status=CASE WHEN status IN ('completed','no_show') THEN status WHEN NEW.chauffeur_id IS NULL THEN 'unassigned' ELSE 'assigned' END,latitude=NULL,longitude=NULL,accuracy=NULL,location_at=NULL,updated_at=now() WHERE booking_id=NEW.id;
   SELECT status INTO prior_status FROM public.booking_trips WHERE booking_id=NEW.id;
   INSERT INTO public.trip_events(booking_id,status,actor,note) VALUES(NEW.id,prior_status,'Yarra team','Chauffeur assignment changed');
  END IF;
  IF NEW.status='completed' AND OLD.status IS DISTINCT FROM NEW.status THEN
   SELECT status INTO prior_status FROM public.booking_trips WHERE booking_id=NEW.id;
   IF prior_status NOT IN ('completed','no_show') THEN
    UPDATE public.booking_trips SET status='completed',updated_at=now() WHERE booking_id=NEW.id;
    INSERT INTO public.trip_events(booking_id,status,actor,note) VALUES(NEW.id,'completed','Yarra team','Booking completed by the office');
   END IF;
  END IF;
 END IF;
 IF NEW.status IN ('cancelled','completed') THEN UPDATE public.booking_trips SET latitude=NULL,longitude=NULL,accuracy=NULL,location_at=NULL WHERE booking_id=NEW.id; END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.sync_booking_trip() FROM PUBLIC,anon,authenticated;