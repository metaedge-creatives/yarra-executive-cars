CREATE OR REPLACE FUNCTION public.prepare_booking_invoice(bid uuid,charge numeric,payment_method_value text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE b public.bookings; c public.company_settings; i public.invoices; net numeric; due date; note text; BEGIN
IF auth.role() <> 'service_role' AND NOT public.has_module(auth.uid(),'bookings') THEN RAISE EXCEPTION 'No booking access'; END IF;
IF charge<=0 OR charge>100000 OR payment_method_value NOT IN ('cash','card','payid','eft','cabcharge') THEN RAISE EXCEPTION 'Invalid payment details'; END IF;
SELECT * INTO b FROM public.bookings WHERE id=bid FOR UPDATE; IF NOT FOUND THEN RAISE EXCEPTION 'Booking not found'; END IF;
IF b.payment_status='paid' THEN RAISE EXCEPTION 'This booking is already paid'; END IF;
SELECT * INTO i FROM public.invoices WHERE booking_id=bid AND kind='invoice' AND status<>'void' ORDER BY created_at LIMIT 1 FOR UPDATE;
IF FOUND THEN IF abs(i.total-charge)>0.009 THEN RAISE EXCEPTION 'Use the existing invoice total'; END IF; RETURN i.id; END IF;
SELECT * INTO c FROM public.company_settings WHERE id=1;
IF c.id IS NULL THEN RAISE EXCEPTION 'Save company settings first'; END IF;
net:=round(charge/(1+(c.gst_percent+c.admin_fee_percent)/100),2); due:=CURRENT_DATE+c.default_due_days;
note:=CASE payment_method_value WHEN 'cash' THEN 'Payment by cash. Unpaid until cash is collected.' WHEN 'card' THEN 'Payment by secure card checkout.' WHEN 'payid' THEN 'Payment by PayID. Unpaid until the transfer is received.' WHEN 'eft' THEN 'Payment by EFT. Unpaid until the transfer is received.' WHEN 'cabcharge' THEN 'Payment by Cab Charge. Unpaid until the account charge is settled.' END;
INSERT INTO public.invoices(number,booking_id,customer_name,customer_email,items,gst_percent,admin_fee_percent,subtotal,total,status,due_at,notes)
VALUES(c.invoice_prefix||upper(substr(replace(gen_random_uuid()::text,'-',''),1,12)),bid,b.name,b.email,jsonb_build_array(jsonb_build_object('description',concat_ws(' → ',b.pickup,b.dropoff),'qty',1,'price',net)),c.gst_percent,c.admin_fee_percent,net,charge,'draft',due,note) RETURNING id INTO i.id;
UPDATE public.bookings SET payment_method=payment_method_value,payment_status='awaiting '||payment_method_value WHERE id=bid;
RETURN i.id; END $$;
REVOKE ALL ON FUNCTION public.prepare_booking_invoice(uuid,numeric,text) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.prepare_booking_invoice(uuid,numeric,text) TO authenticated,service_role;

CREATE OR REPLACE FUNCTION public.collect_booking_payment(bid uuid,charge numeric,method_value text DEFAULT 'cash') RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE b public.bookings; i public.invoices; paid numeric; pid uuid; label text; BEGIN
IF auth.role()<>'service_role' AND NOT public.has_module(auth.uid(),'bookings') THEN RAISE EXCEPTION 'No booking access'; END IF;
IF method_value NOT IN ('cash','payid','eft','cabcharge') THEN RAISE EXCEPTION 'Invalid payment method'; END IF;
SELECT * INTO b FROM public.bookings WHERE id=bid FOR UPDATE; IF NOT FOUND THEN RAISE EXCEPTION 'Booking not found'; END IF;
IF b.payment_status='paid' THEN RAISE EXCEPTION 'Payment was already collected'; END IF;
SELECT * INTO i FROM public.invoices WHERE booking_id=bid AND kind='invoice' AND status<>'void' ORDER BY created_at LIMIT 1 FOR UPDATE;
IF NOT FOUND THEN RAISE EXCEPTION 'Create the invoice first'; END IF;
SELECT coalesce(sum(amount),0) INTO paid FROM public.payments WHERE invoice_id=i.id;
IF charge<=0 OR abs(charge-(i.total-paid))>0.009 THEN RAISE EXCEPTION 'Collect the outstanding invoice balance'; END IF;
label:=CASE method_value WHEN 'cash' THEN 'cash' WHEN 'payid' THEN 'PayID' WHEN 'eft' THEN 'EFT' WHEN 'cabcharge' THEN 'Cab Charge' END;
INSERT INTO public.payments(invoice_id,booking_id,amount,method,paid_at,receipt_number,notes) VALUES(i.id,bid,charge,method_value,CURRENT_DATE,'RC-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,12)),'Payment received by '||label||' and confirmed by portal staff') RETURNING id INTO pid;
UPDATE public.invoices SET status='paid',paid_at=CURRENT_DATE WHERE id=i.id;
UPDATE public.bookings SET payment_method=method_value,payment_status='paid' WHERE id=bid; RETURN pid; END $$;
REVOKE ALL ON FUNCTION public.collect_booking_payment(uuid,numeric,text) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.collect_booking_payment(uuid,numeric,text) TO authenticated,service_role;

CREATE OR REPLACE FUNCTION public.collect_booking_cash(bid uuid,charge numeric) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN RETURN public.collect_booking_payment(bid,charge,'cash'); END $$;
REVOKE ALL ON FUNCTION public.collect_booking_cash(uuid,numeric) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.collect_booking_cash(uuid,numeric) TO authenticated,service_role;