-- Supabase Function to sync auth users to user_profiles table
-- This will automatically create a user_profile when a new user signs up

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email, full_name)
  VALUES (new.id, new.email, new.user_metadata->>'full_name')
  ON CONFLICT (id) DO UPDATE 
  SET full_name = excluded.full_name;
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger to run this function when a new user is created
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- If you already have users, run this to sync existing ones:
INSERT INTO public.user_profiles (id, email, full_name)
SELECT 
  id, 
  email, 
  COALESCE(raw_user_meta_data->>'full_name', '') as full_name
FROM auth.users
ON CONFLICT (id) DO NOTHING;
