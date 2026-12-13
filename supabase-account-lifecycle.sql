-- Run once in the SQL Editor of the ORIGINAL store database.
-- Safe to rerun. Keeps existing profiles, roles, orders and RLS policies unchanged.
BEGIN;

CREATE OR REPLACE FUNCTION public.create_store_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  -- Do not reserve unique phone numbers from unverified signup metadata.
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, NULLIF(left(COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', ''), 200), ''))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.create_store_profile() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created_store_profile ON auth.users;
CREATE TRIGGER on_auth_user_created_store_profile
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.create_store_profile();

CREATE OR REPLACE FUNCTION public.ensure_current_profile()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  -- Auth existence is checked in SQL too: a deleted user's old JWT cannot recreate a profile.
  IF auth.uid() IS NULL OR NOT EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid()) THEN
    RAISE EXCEPTION 'Account is no longer available' USING ERRCODE = '28000';
  END IF;
  INSERT INTO public.profiles (id, full_name)
  SELECT id, NULLIF(left(COALESCE(raw_user_meta_data->>'full_name', raw_user_meta_data->>'name', ''), 200), '')
  FROM auth.users WHERE id = auth.uid()
  ON CONFLICT (id) DO NOTHING;
END;
$$;
REVOKE ALL ON FUNCTION public.ensure_current_profile() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ensure_current_profile() TO authenticated;

-- Repair existing accounts without changing their saved details.
INSERT INTO public.profiles (id, full_name)
SELECT id, NULLIF(left(COALESCE(raw_user_meta_data->>'full_name', raw_user_meta_data->>'name', ''), 200), '')
FROM auth.users
ON CONFLICT (id) DO NOTHING;

COMMIT;