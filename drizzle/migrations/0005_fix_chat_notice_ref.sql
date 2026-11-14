CREATE OR REPLACE FUNCTION public.yarra_customer_from_chat() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  PERFORM public.yarra_upsert_customer(NEW.name, NEW.email, NEW.phone, 'Added from website live chat');
  INSERT INTO public.admin_notifications(type,title,body,link,ref_id) VALUES ('chat','New live chat from '||NEW.name, NEW.email||' · '||NEW.phone, '/admin/chats?id='||NEW.id, NEW.id);
  RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.yarra_chat_message_notice() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n text;
BEGIN
  IF NEW.role <> 'visitor' THEN RETURN NEW; END IF;
  SELECT name INTO n FROM public.chat_sessions WHERE id = NEW.session_id;
  INSERT INTO public.admin_notifications(type,title,body,link,ref_id) VALUES ('chat','New chat message from '||coalesce(n,'visitor'), left(NEW.content,140), '/admin/chats?id='||NEW.session_id, NEW.session_id);
  RETURN NEW;
END $$;