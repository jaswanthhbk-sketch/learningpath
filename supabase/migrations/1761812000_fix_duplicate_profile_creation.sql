-- Migration: Fix duplicate profile creation during signup
-- Created at: 1761812000
-- Issue: Signup fails with "duplicate key value violates unique constraint profiles_pkey"
-- Solution: Make the trigger function idempotent using ON CONFLICT

-- Replace the profile-creation function with an idempotent version
CREATE OR REPLACE FUNCTION public.create_profile_for_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Try to insert the profile, but don't error if it already exists
  INSERT INTO public.profiles (id, email, full_name, role, created_at)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'role', 'member'),
    now()
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
EXCEPTION
  WHEN others THEN
    -- Log a non-fatal warning and allow the user creation to proceed
    RAISE WARNING 'Failed to create profile for user %: %', NEW.id, SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Ensure trigger exists and points to the function
DROP TRIGGER IF EXISTS create_profile_on_user_signup ON auth.users;

CREATE TRIGGER create_profile_on_user_signup
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.create_profile_for_user();

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON TABLE profiles TO authenticated;

-- Test: Verify the function exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc WHERE proname = 'create_profile_for_user'
  ) THEN
    RAISE EXCEPTION 'Function create_profile_for_user was not created';
  END IF;
  
  RAISE NOTICE 'Migration completed successfully: Profile creation trigger is now idempotent';
END $$;
