DROP POLICY booking_trips_read ON public.booking_trips;
CREATE POLICY booking_trips_read ON public.booking_trips FOR SELECT TO authenticated USING ((select public.has_module((select auth.uid()),'bookings')) OR (select public.has_module((select auth.uid()),'fleet')));
CREATE OR REPLACE FUNCTION public.trip_progress_secure(_booking_id uuid,_status text,_actor text,_token uuid DEFAULT NULL,_note text DEFAULT '',_waiting integer DEFAULT NULL) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 PERFORM id FROM public.bookings WHERE id=_booking_id FOR UPDATE;
 IF _actor='Chauffeur' AND NOT EXISTS(SELECT 1 FROM public.trip_access WHERE booking_id=_booking_id AND driver_token=_token) THEN RAISE EXCEPTION 'Driver link is no longer valid'; END IF;
 PERFORM public.trip_progress(_booking_id,_status,_actor,_note,_waiting);
END $$;
REVOKE ALL ON FUNCTION public.trip_progress_secure(uuid,text,text,uuid,text,integer) FROM PUBLIC,anon,authenticated; GRANT EXECUTE ON FUNCTION public.trip_progress_secure(uuid,text,text,uuid,text,integer) TO service_role;
CREATE OR REPLACE FUNCTION public.trip_location_secure(_booking_id uuid,_token uuid,_lat double precision DEFAULT NULL,_lng double precision DEFAULT NULL,_accuracy double precision DEFAULT NULL) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 PERFORM id FROM public.bookings WHERE id=_booking_id FOR UPDATE;
 IF NOT EXISTS(SELECT 1 FROM public.trip_access WHERE booking_id=_booking_id AND driver_token=_token) THEN RAISE EXCEPTION 'Driver link is no longer valid'; END IF;
 PERFORM public.trip_location(_booking_id,_lat,_lng,_accuracy);
END $$;
REVOKE ALL ON FUNCTION public.trip_location_secure(uuid,uuid,double precision,double precision,double precision) FROM PUBLIC,anon,authenticated; GRANT EXECUTE ON FUNCTION public.trip_location_secure(uuid,uuid,double precision,double precision,double precision) TO service_role;
CREATE OR REPLACE FUNCTION public.link_trip_driver(_token uuid,_user_id uuid,_email text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE bid uuid; cid uuid;
BEGIN
 SELECT booking_id INTO bid FROM public.trip_access WHERE driver_token=_token;
 SELECT chauffeur_id INTO cid FROM public.bookings WHERE id=bid FOR UPDATE;
 IF cid IS NULL OR NOT EXISTS(SELECT 1 FROM public.trip_access WHERE booking_id=bid AND driver_token=_token) THEN RAISE EXCEPTION 'Driver link is no longer valid'; END IF;
 INSERT INTO public.driver_accounts(chauffeur_id,user_id,email) VALUES(cid,_user_id,_email);
END $$;
REVOKE ALL ON FUNCTION public.link_trip_driver(uuid,uuid,text) FROM PUBLIC,anon,authenticated; GRANT EXECUTE ON FUNCTION public.link_trip_driver(uuid,uuid,text) TO service_role;