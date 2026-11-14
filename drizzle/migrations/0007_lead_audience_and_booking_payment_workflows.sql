ALTER TABLE public.mkt_contacts ADD COLUMN IF NOT EXISTS lead_id uuid;
CREATE OR REPLACE FUNCTION public.sync_lead_audience() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE e text; BEGIN
IF NOT COALESCE((SELECT sync_leads FROM public.mkt_settings WHERE id=1),true) THEN RETURN NEW; END IF;
e:=lower(trim(NEW.email)); IF e IS NULL OR e !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' THEN RETURN NEW; END IF;
INSERT INTO public.mkt_contacts(email,first_name,last_name,phone,source,tags,status,lead_id)
VALUES(e,split_part(trim(NEW.name),' ',1),trim(substr(trim(NEW.name),length(split_part(trim(NEW.name),' ',1))+1)),NEW.phone,'lead',ARRAY['lead'],'unsubscribed',NEW.id)
ON CONFLICT(email) DO UPDATE SET first_name=EXCLUDED.first_name,last_name=EXCLUDED.last_name,phone=COALESCE(EXCLUDED.phone,mkt_contacts.phone),lead_id=EXCLUDED.lead_id,tags=CASE WHEN 'lead'=ANY(mkt_contacts.tags) THEN mkt_contacts.tags ELSE array_append(mkt_contacts.tags,'lead') END;
RETURN NEW; END $$;
REVOKE ALL ON FUNCTION public.sync_lead_audience() FROM PUBLIC;
CREATE TRIGGER leads_to_audience AFTER INSERT OR UPDATE OF name,email,phone ON public.leads FOR EACH ROW EXECUTE FUNCTION public.sync_lead_audience();
CREATE OR REPLACE FUNCTION public.prepare_booking_invoice(bid uuid,charge numeric,payment_method_value text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE b public.bookings; c public.company_settings; i public.invoices; net numeric; due date; BEGIN
IF auth.role() <> 'service_role' AND NOT public.has_module(auth.uid(),'bookings') THEN RAISE EXCEPTION 'No booking access'; END IF;
IF charge<=0 OR charge>100000 OR payment_method_value NOT IN ('cash','card') THEN RAISE EXCEPTION 'Invalid payment details'; END IF;
SELECT * INTO b FROM public.bookings WHERE id=bid FOR UPDATE; IF NOT FOUND THEN RAISE EXCEPTION 'Booking not found'; END IF;
IF b.payment_status='paid' THEN RAISE EXCEPTION 'This booking is already paid'; END IF;
SELECT * INTO i FROM public.invoices WHERE booking_id=bid AND kind='invoice' AND status<>'void' ORDER BY created_at LIMIT 1 FOR UPDATE;
IF FOUND THEN IF abs(i.total-charge)>0.009 THEN RAISE EXCEPTION 'Use the existing invoice total'; END IF; RETURN i.id; END IF;
SELECT * INTO c FROM public.company_settings WHERE id=1;
IF c.id IS NULL THEN RAISE EXCEPTION 'Save company settings first'; END IF;
net:=round(charge/(1+(c.gst_percent+c.admin_fee_percent)/100),2); due:=CURRENT_DATE+c.default_due_days;
INSERT INTO public.invoices(number,booking_id,customer_name,customer_email,items,gst_percent,admin_fee_percent,subtotal,total,status,due_at,notes)
VALUES(c.invoice_prefix||upper(substr(replace(gen_random_uuid()::text,'-',''),1,12)),bid,b.name,b.email,jsonb_build_array(jsonb_build_object('description',concat_ws(' → ',b.pickup,b.dropoff),'qty',1,'price',net)),c.gst_percent,c.admin_fee_percent,net,charge,'draft',due,CASE WHEN payment_method_value='cash' THEN 'Payment by cash. Unpaid until cash is collected.' ELSE 'Payment by secure card checkout.' END) RETURNING id INTO i.id;
UPDATE public.bookings SET payment_method=payment_method_value,payment_status=CASE WHEN payment_method_value='cash' THEN 'awaiting cash' ELSE 'awaiting card' END WHERE id=bid;
RETURN i.id; END $$;
REVOKE ALL ON FUNCTION public.prepare_booking_invoice(uuid,numeric,text) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.prepare_booking_invoice(uuid,numeric,text) TO authenticated,service_role;
CREATE OR REPLACE FUNCTION public.collect_booking_cash(bid uuid,charge numeric) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE b public.bookings; i public.invoices; paid numeric; pid uuid; BEGIN
IF auth.role()<>'service_role' AND NOT public.has_module(auth.uid(),'bookings') THEN RAISE EXCEPTION 'No booking access'; END IF;
SELECT * INTO b FROM public.bookings WHERE id=bid FOR UPDATE; IF NOT FOUND THEN RAISE EXCEPTION 'Booking not found'; END IF;
IF b.payment_status='paid' THEN RAISE EXCEPTION 'Cash was already collected'; END IF;
SELECT * INTO i FROM public.invoices WHERE booking_id=bid AND kind='invoice' AND status<>'void' ORDER BY created_at LIMIT 1 FOR UPDATE;
IF NOT FOUND THEN RAISE EXCEPTION 'Create the cash invoice first'; END IF;
SELECT coalesce(sum(amount),0) INTO paid FROM public.payments WHERE invoice_id=i.id;
IF charge<=0 OR abs(charge-(i.total-paid))>0.009 THEN RAISE EXCEPTION 'Collect the outstanding invoice balance'; END IF;
INSERT INTO public.payments(invoice_id,booking_id,amount,method,paid_at,receipt_number,notes) VALUES(i.id,bid,charge,'cash',CURRENT_DATE,'RC-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,12)),'Cash collected by portal staff') RETURNING id INTO pid;
UPDATE public.invoices SET status='paid',paid_at=CURRENT_DATE WHERE id=i.id;
UPDATE public.bookings SET payment_method='cash',payment_status='paid' WHERE id=bid; RETURN pid; END $$;
REVOKE ALL ON FUNCTION public.collect_booking_cash(uuid,numeric) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.collect_booking_cash(uuid,numeric) TO authenticated,service_role;
CREATE OR REPLACE FUNCTION public.settle_stripe_link(external text,charge numeric,ref text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE l public.payment_links; pid uuid; total_paid numeric; invoice_total numeric; BEGIN
SELECT * INTO l FROM public.payment_links WHERE provider='stripe' AND external_id=external FOR UPDATE;
IF NOT FOUND THEN RAISE EXCEPTION 'Payment link not found'; END IF;
IF l.paid THEN SELECT id INTO pid FROM public.payments WHERE reference=ref AND booking_id IS NOT DISTINCT FROM l.booking_id LIMIT 1; RETURN pid; END IF;
IF charge<=0 OR abs(charge-l.amount)>0.009 THEN RAISE EXCEPTION 'Card payment amount mismatch'; END IF;
IF l.booking_id IS NOT NULL THEN PERFORM id FROM public.bookings WHERE id=l.booking_id FOR UPDATE; END IF;
INSERT INTO public.payments(invoice_id,booking_id,amount,method,reference,paid_at,receipt_number,notes) VALUES(l.invoice_id,l.booking_id,charge,'card',ref,CURRENT_DATE,'RC-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,12)),'Confirmed Stripe card payment') RETURNING id INTO pid;
UPDATE public.payment_links SET paid=true,paid_at=now() WHERE id=l.id;
IF l.invoice_id IS NOT NULL THEN
SELECT total INTO invoice_total FROM public.invoices WHERE id=l.invoice_id FOR UPDATE;
SELECT coalesce(sum(amount),0) INTO total_paid FROM public.payments WHERE invoice_id=l.invoice_id;
IF total_paid>=invoice_total-0.009 THEN UPDATE public.invoices SET status='paid',paid_at=CURRENT_DATE WHERE id=l.invoice_id; END IF;
END IF;
IF l.booking_id IS NOT NULL THEN UPDATE public.bookings SET payment_status='paid',payment_method='card' WHERE id=l.booking_id; END IF;
RETURN pid; END $$;
REVOKE ALL ON FUNCTION public.settle_stripe_link(text,numeric,text) FROM PUBLIC,anon,authenticated; GRANT EXECUTE ON FUNCTION public.settle_stripe_link(text,numeric,text) TO service_role;