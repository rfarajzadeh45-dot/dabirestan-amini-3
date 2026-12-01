CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE r text := NEW.raw_app_meta_data->>'role';
BEGIN
  INSERT INTO public.profiles (id, full_name, email, username)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''), NEW.email, NULLIF(lower(NEW.raw_app_meta_data->>'username'), ''));
  IF r IN ('admin','teacher','student','parent') THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, r::public.app_role);
  END IF;
  RETURN NEW;
END $$;