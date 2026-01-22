-- Add photo_url columns to wills and recipients tables for image storage

-- Add photo_url to wills table
ALTER TABLE wills ADD COLUMN IF NOT EXISTS photo_url TEXT;

-- Add photo_url to recipients table  
ALTER TABLE recipients ADD COLUMN IF NOT EXISTS photo_url TEXT;

-- Create a simple media storage table for will and recipient photos (base64 data)
CREATE TABLE IF NOT EXISTS will_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  will_id UUID NOT NULL REFERENCES wills(id) ON DELETE CASCADE,
  photo_data TEXT NOT NULL,
  photo_name VARCHAR(255),
  photo_type VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS recipient_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  recipient_id UUID NOT NULL REFERENCES recipients(id) ON DELETE CASCADE,
  photo_data TEXT NOT NULL,
  photo_name VARCHAR(255),
  photo_type VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_will_photos_user_id ON will_photos(user_id);
CREATE INDEX IF NOT EXISTS idx_will_photos_will_id ON will_photos(will_id);
CREATE INDEX IF NOT EXISTS idx_recipient_photos_user_id ON recipient_photos(user_id);
CREATE INDEX IF NOT EXISTS idx_recipient_photos_recipient_id ON recipient_photos(recipient_id);
