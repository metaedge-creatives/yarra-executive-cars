ALTER TABLE public.company_settings ADD COLUMN IF NOT EXISTS payid_enabled boolean NOT NULL DEFAULT true;

CREATE TABLE public.payid_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  booking_id uuid NOT NULL UNIQUE REFERENCES public.bookings(id) ON DELETE CASCADE,
  access_token uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','submitted','verifying','paid','rejected','refunded')),
  amount numeric,
  receipt_path text,
  receipt_name text,
  receipt_mime text,
  receipt_size integer,
  customer_note text NOT NULL DEFAULT '',
  admin_note text NOT NULL DEFAULT '',
  submitted_at timestamptz,
  verified_at timestamptz,
  verified_by uuid,
  verified_by_name text NOT NULL DEFAULT '',
  invoice_id uuid,
  payment_id uuid
);
GRANT SELECT ON public.payid_payments TO authenticated;
GRANT ALL ON public.payid_payments TO service_role;
ALTER TABLE public.payid_payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY payid_payments_staff_read ON public.payid_payments FOR SELECT TO authenticated
  USING (public.has_module(auth.uid(),'receipts') OR public.has_module(auth.uid(),'bookings'));

CREATE TABLE public.payid_payment_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  payid_payment_id uuid NOT NULL REFERENCES public.payid_payments(id) ON DELETE CASCADE,
  action text NOT NULL,
  from_status text,
  to_status text,
  actor_id uuid,
  actor_name text NOT NULL DEFAULT '',
  note text NOT NULL DEFAULT ''
);
CREATE INDEX payid_payment_events_payment_idx ON public.payid_payment_events(payid_payment_id, created_at);
GRANT SELECT ON public.payid_payment_events TO authenticated;
GRANT ALL ON public.payid_payment_events TO service_role;
ALTER TABLE public.payid_payment_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY payid_payment_events_staff_read ON public.payid_payment_events FOR SELECT TO authenticated
  USING (public.has_module(auth.uid(),'receipts') OR public.has_module(auth.uid(),'bookings'));

-- Keeps one PayID record per PayID booking and follows payments marked from the booking page.
CREATE OR REPLACE FUNCTION public.sync_payid_payment() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE method text; pid uuid; prev text; BEGIN
  method := lower(replace(coalesce(NEW.payment_method, NEW.details->>'payment', ''), ' ', ''));
  IF method = 'payid' THEN
    INSERT INTO public.payid_payments(booking_id) VALUES (NEW.id) ON CONFLICT (booking_id) DO NOTHING RETURNING id INTO pid;
    IF pid IS NOT NULL THEN
      INSERT INTO public.payid_payment_events(payid_payment_id, action, to_status, actor_name, note) VALUES (pid, 'created', 'pending', 'System', 'PayID chosen for this booking');
    END IF;
    IF NEW.payment_status = 'paid' THEN
      SELECT id, status INTO pid, prev FROM public.payid_payments WHERE booking_id = NEW.id AND status NOT IN ('paid','refunded') FOR UPDATE;
      IF pid IS NOT NULL THEN
        UPDATE public.payid_payments SET status='paid', amount=coalesce(amount, NEW.fare), verified_at=now(), verified_by=auth.uid(), updated_at=now() WHERE id = pid;
        INSERT INTO public.payid_payment_events(payid_payment_id, action, from_status, to_status, actor_id, actor_name, note) VALUES (pid, 'approved', prev, 'paid', auth.uid(), 'Team member', 'Marked as received from the booking page');
      END IF;
    END IF;
  ELSIF NEW.payment_status = 'paid' THEN
    DELETE FROM public.payid_payments WHERE booking_id = NEW.id AND status = 'pending' AND receipt_path IS NULL;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER bookings_sync_payid AFTER INSERT OR UPDATE OF payment_method, payment_status ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.sync_payid_payment();

-- Customer uploaded a receipt: never marks anything paid.
CREATE OR REPLACE FUNCTION public.payid_receipt_submitted(tok uuid, path text, file_name text, mime text, file_size integer, note text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE p public.payid_payments; b public.bookings; BEGIN
  IF auth.role() <> 'service_role' THEN RAISE EXCEPTION 'Not allowed'; END IF;
  SELECT * INTO p FROM public.payid_payments WHERE access_token = tok FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Payment not found'; END IF;
  IF p.status NOT IN ('pending','submitted','rejected') THEN RAISE EXCEPTION 'A receipt can no longer be uploaded for this payment'; END IF;
  SELECT * INTO b FROM public.bookings WHERE id = p.booking_id FOR UPDATE;
  UPDATE public.payid_payments SET status='submitted', receipt_path=path, receipt_name=left(file_name,200), receipt_mime=mime, receipt_size=file_size, customer_note=left(coalesce(note,''),500), submitted_at=now(), updated_at=now() WHERE id = p.id;
  IF b.payment_status <> 'paid' THEN UPDATE public.bookings SET payment_status='payment submitted' WHERE id = b.id; END IF;
  INSERT INTO public.payid_payment_events(payid_payment_id, action, from_status, to_status, actor_name, note) VALUES (p.id, 'receipt_uploaded', p.status, 'submitted', 'Customer', left(coalesce(note,''),500));
  INSERT INTO public.admin_notifications(type, title, body, link, ref_id) VALUES ('payment', 'PayID receipt to verify', b.name || ' uploaded a PayID receipt for booking ' || b.booking_number, '/admin/payid', b.id);
  RETURN p.receipt_path;
END $$;

CREATE OR REPLACE FUNCTION public.payid_set_status(pid uuid, new_status text, actor uuid, actor_label text, note text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE p public.payid_payments; n text := btrim(coalesce(note,'')); BEGIN
  IF auth.role() <> 'service_role' THEN RAISE EXCEPTION 'Not allowed'; END IF;
  IF new_status NOT IN ('verifying','rejected') THEN RAISE EXCEPTION 'Invalid status'; END IF;
  SELECT * INTO p FROM public.payid_payments WHERE id = pid FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Payment not found'; END IF;
  IF p.status IN ('paid','refunded') THEN RAISE EXCEPTION 'This payment is already finalised'; END IF;
  IF p.status = new_status THEN RAISE EXCEPTION 'This payment already has that status'; END IF;
  IF new_status = 'rejected' AND n = '' THEN RAISE EXCEPTION 'Add a reason for the rejection'; END IF;
  UPDATE public.payid_payments SET status=new_status, admin_note=CASE WHEN n<>'' THEN n ELSE admin_note END,
    verified_at=CASE WHEN new_status='rejected' THEN now() ELSE verified_at END,
    verified_by=CASE WHEN new_status='rejected' THEN actor ELSE verified_by END,
    verified_by_name=CASE WHEN new_status='rejected' THEN coalesce(actor_label,'') ELSE verified_by_name END, updated_at=now() WHERE id = pid;
  UPDATE public.bookings SET payment_status=CASE new_status WHEN 'verifying' THEN 'under verification' ELSE 'rejected' END WHERE id = p.booking_id AND payment_status <> 'paid';
  INSERT INTO public.payid_payment_events(payid_payment_id, action, from_status, to_status, actor_id, actor_name, note) VALUES (pid, CASE new_status WHEN 'verifying' THEN 'verification_started' ELSE 'rejected' END, p.status, new_status, actor, coalesce(actor_label,''), n);
END $$;

-- Approval: invoice, payment record and booking status change together, once only.
CREATE OR REPLACE FUNCTION public.payid_approve(pid uuid, actor uuid, actor_label text, charge numeric, note text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE p public.payid_payments; b public.bookings; i public.invoices; settled numeric; due numeric; inv uuid; pay uuid; n text := btrim(coalesce(note,'')); BEGIN
  IF auth.role() <> 'service_role' THEN RAISE EXCEPTION 'Not allowed'; END IF;
  SELECT * INTO p FROM public.payid_payments WHERE id = pid FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Payment not found'; END IF;
  IF p.status = 'paid' THEN RAISE EXCEPTION 'This PayID payment was already approved'; END IF;
  IF p.status = 'refunded' THEN RAISE EXCEPTION 'A refunded payment cannot be approved'; END IF;
  SELECT * INTO b FROM public.bookings WHERE id = p.booking_id FOR UPDATE;
  IF b.payment_status = 'paid' THEN RAISE EXCEPTION 'This booking is already paid'; END IF;
  SELECT * INTO i FROM public.invoices WHERE booking_id = b.id AND kind='invoice' AND status<>'void' ORDER BY created_at LIMIT 1;
  IF FOUND THEN
    SELECT coalesce(sum(amount),0) INTO settled FROM public.payments WHERE invoice_id = i.id;
    due := i.total - settled; inv := i.id;
  ELSE due := charge; END IF;
  IF due IS NULL OR due <= 0 OR due > 100000 THEN RAISE EXCEPTION 'Enter the amount received in AUD'; END IF;
  UPDATE public.payid_payments SET status='paid', amount=due, verified_at=now(), verified_by=actor, verified_by_name=coalesce(actor_label,''), admin_note=CASE WHEN n<>'' THEN n ELSE admin_note END, updated_at=now() WHERE id = pid;
  IF inv IS NULL THEN inv := public.prepare_booking_invoice(b.id, due, 'payid'); END IF;
  pay := public.collect_booking_payment(b.id, due, 'payid');
  UPDATE public.payid_payments SET invoice_id=inv, payment_id=pay WHERE id = pid;
  INSERT INTO public.payid_payment_events(payid_payment_id, action, from_status, to_status, actor_id, actor_name, note) VALUES (pid, 'approved', p.status, 'paid', actor, coalesce(actor_label,''), n);
  RETURN pay;
END $$;

CREATE OR REPLACE FUNCTION public.payid_refund(pid uuid, actor uuid, actor_label text, note text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE p public.payid_payments; n text := btrim(coalesce(note,'')); BEGIN
  IF auth.role() <> 'service_role' THEN RAISE EXCEPTION 'Not allowed'; END IF;
  SELECT * INTO p FROM public.payid_payments WHERE id = pid FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Payment not found'; END IF;
  IF p.status <> 'paid' THEN RAISE EXCEPTION 'Only a paid payment can be refunded'; END IF;
  IF n = '' THEN RAISE EXCEPTION 'Add a note about the refund'; END IF;
  UPDATE public.payid_payments SET status='refunded', admin_note=n, updated_at=now() WHERE id = pid;
  IF p.amount IS NOT NULL AND p.amount > 0 THEN
    INSERT INTO public.payments(invoice_id, booking_id, amount, method, paid_at, notes) VALUES (p.invoice_id, p.booking_id, -p.amount, 'payid', CURRENT_DATE, 'PayID refund: ' || n);
  END IF;
  IF p.invoice_id IS NOT NULL THEN UPDATE public.invoices SET status='void' WHERE id = p.invoice_id; END IF;
  UPDATE public.bookings SET payment_status='refunded' WHERE id = p.booking_id;
  INSERT INTO public.payid_payment_events(payid_payment_id, action, from_status, to_status, actor_id, actor_name, note) VALUES (pid, 'refunded', 'paid', 'refunded', actor, coalesce(actor_label,''), n);
END $$;

CREATE OR REPLACE FUNCTION public.payid_add_note(pid uuid, actor uuid, actor_label text, note text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE p public.payid_payments; n text := btrim(coalesce(note,'')); BEGIN
  IF auth.role() <> 'service_role' THEN RAISE EXCEPTION 'Not allowed'; END IF;
  IF n = '' THEN RAISE EXCEPTION 'Write a note first'; END IF;
  SELECT * INTO p FROM public.payid_payments WHERE id = pid FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Payment not found'; END IF;
  UPDATE public.payid_payments SET admin_note=n, updated_at=now() WHERE id = pid;
  INSERT INTO public.payid_payment_events(payid_payment_id, action, from_status, to_status, actor_id, actor_name, note) VALUES (pid, 'note', p.status, p.status, actor, coalesce(actor_label,''), n);
END $$;

REVOKE EXECUTE ON FUNCTION public.sync_payid_payment() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.payid_receipt_submitted(uuid, text, text, text, integer, text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.payid_set_status(uuid, text, uuid, text, text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.payid_approve(uuid, uuid, text, numeric, text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.payid_refund(uuid, uuid, text, text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.payid_add_note(uuid, uuid, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.payid_receipt_submitted(uuid, text, text, text, integer, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.payid_set_status(uuid, text, uuid, text, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.payid_approve(uuid, uuid, text, numeric, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.payid_refund(uuid, uuid, text, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.payid_add_note(uuid, uuid, text, text) TO service_role;