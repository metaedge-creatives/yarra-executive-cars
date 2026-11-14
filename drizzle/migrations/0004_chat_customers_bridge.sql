CREATE OR REPLACE FUNCTION public.yarra_upsert_customer(_name text, _email text, _phone text, _note text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF coalesce(trim(_email),'') = '' THEN RETURN; END IF;
  IF EXISTS (SELECT 1 FROM public.customers WHERE lower(email) = lower(trim(_email))) THEN
    UPDATE public.customers SET phone = coalesce(nullif(phone,''), _phone) WHERE lower(email) = lower(trim(_email));
  ELSE
    INSERT INTO public.customers(name,email,phone,notes) VALUES (coalesce(nullif(trim(_name),''),'Website customer'), trim(_email), _phone, _note);
  END IF;
END $$;
REVOKE ALL ON FUNCTION public.yarra_upsert_customer(text,text,text,text) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.yarra_customer_from_booking() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN PERFORM public.yarra_upsert_customer(NEW.name, NEW.email, NEW.phone, 'Added from a website booking request'); RETURN NEW; END $$;
CREATE OR REPLACE FUNCTION public.yarra_customer_from_contact() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN PERFORM public.yarra_upsert_customer(NEW.name, NEW.email, NEW.phone, 'Added from a website enquiry'); RETURN NEW; END $$;
CREATE OR REPLACE FUNCTION public.yarra_customer_from_chat() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  PERFORM public.yarra_upsert_customer(NEW.name, NEW.email, NEW.phone, 'Added from website live chat');
  INSERT INTO public.admin_notifications(type,title,body,link,ref_id) VALUES ('chat','New live chat from '||NEW.name, NEW.email||' · '||NEW.phone, '/admin/chats?id='||NEW.id, NEW.id::text);
  RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.yarra_chat_message_notice() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n text;
BEGIN
  IF NEW.role <> 'visitor' THEN RETURN NEW; END IF;
  SELECT name INTO n FROM public.chat_sessions WHERE id = NEW.session_id;
  INSERT INTO public.admin_notifications(type,title,body,link,ref_id) VALUES ('chat','New chat message from '||coalesce(n,'visitor'), left(NEW.content,140), '/admin/chats?id='||NEW.session_id, NEW.session_id::text);
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS yarra_booking_customer ON public.booking_requests;
CREATE TRIGGER yarra_booking_customer AFTER INSERT ON public.booking_requests FOR EACH ROW EXECUTE FUNCTION public.yarra_customer_from_booking();
DROP TRIGGER IF EXISTS yarra_contact_customer ON public.contact_submissions;
CREATE TRIGGER yarra_contact_customer AFTER INSERT ON public.contact_submissions FOR EACH ROW EXECUTE FUNCTION public.yarra_customer_from_contact();
DROP TRIGGER IF EXISTS yarra_chat_customer ON public.chat_sessions;
CREATE TRIGGER yarra_chat_customer AFTER INSERT ON public.chat_sessions FOR EACH ROW EXECUTE FUNCTION public.yarra_customer_from_chat();
DROP TRIGGER IF EXISTS yarra_chat_notice ON public.chat_messages;
CREATE TRIGGER yarra_chat_notice AFTER INSERT ON public.chat_messages FOR EACH ROW EXECUTE FUNCTION public.yarra_chat_message_notice();

INSERT INTO public.customers(name,email,phone,notes)
SELECT DISTINCT ON (lower(email)) name, email, phone, 'Added from a website booking request' FROM public.booking_requests b
WHERE coalesce(email,'')<>'' AND NOT EXISTS (SELECT 1 FROM public.customers c WHERE lower(c.email)=lower(b.email));