-- Add photo_url column to recipients table for storing recipient profile photos
ALTER TABLE public.recipients 
ADD COLUMN IF NOT EXISTS photo_url text;

-- Create storage bucket for recipient photos (if not exists)
-- Note: This needs to be run in Supabase dashboard or via CLI
-- INSERT INTO storage.buckets (id, name, public) 
-- VALUES ('recipient-photos', 'recipient-photos', true)
-- ON CONFLICT (id) DO NOTHING;

-- Add comment for documentation
COMMENT ON COLUMN public.recipients.photo_url IS 'URL/path to the recipient profile photo stored in Supabase storage';
