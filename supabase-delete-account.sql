-- Run once in the SQL Editor of the ORIGINAL store database.
-- Lets a signed-in customer permanently delete their own account (never anyone else's).
CREATE OR REPLACE FUNCTION public.delete_own_account()
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not signed in' USING ERRCODE = '28000'; END IF;
  IF public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'The store owner account cannot be deleted here'; END IF;
  UPDATE public.orders SET user_id = NULL WHERE user_id = auth.uid(); -- keep order history for the shop
  DELETE FROM public.profiles WHERE id = auth.uid();
  DELETE FROM auth.users WHERE id = auth.uid();
END $$;
REVOKE ALL ON FUNCTION public.delete_own_account() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.delete_own_account() TO authenticated;
