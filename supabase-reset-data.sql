CREATE OR REPLACE FUNCTION public.reset_user_data()
RETURNS void AS $$
BEGIN
  -- Delete all data associated with the currently authenticated user
  DELETE FROM public.transactions WHERE user_id = auth.uid();
  DELETE FROM public.categories WHERE user_id = auth.uid();
  DELETE FROM public.budgets WHERE user_id = auth.uid();
END;
$$ LANGUAGE plpgsql;
