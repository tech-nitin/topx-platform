-- Create submissions table for Treasure in the Shell event
CREATE TABLE IF NOT EXISTS submissions (
  id SERIAL PRIMARY KEY,
  participant_name TEXT NOT NULL,
  password TEXT,
  level INTEGER,
  submission_file_url TEXT,
  submission_file_name TEXT,
  difficulty_rating INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE submissions ADD COLUMN IF NOT EXISTS password TEXT;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_submissions_participant_name ON submissions(participant_name);
CREATE INDEX IF NOT EXISTS idx_submissions_level ON submissions(level);
CREATE INDEX IF NOT EXISTS idx_submissions_created_at ON submissions(created_at DESC);

-- Store unique passwords per participant
CREATE TABLE IF NOT EXISTS participant_passwords (
  participant_name TEXT PRIMARY KEY,
  password TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE participant_passwords ENABLE ROW LEVEL SECURITY;

-- Verify participant password (used by RLS policy)
CREATE OR REPLACE FUNCTION public.verify_submission_password(
  p_participant_name TEXT,
  p_password TEXT
)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.participant_passwords p
    WHERE p.participant_name = p_participant_name
      AND p.password = p_password
  );
$$;

GRANT EXECUTE ON FUNCTION public.verify_submission_password(TEXT, TEXT) TO anon;
GRANT EXECUTE ON FUNCTION public.verify_submission_password(TEXT, TEXT) TO authenticated;

-- Enable Row Level Security (RLS)
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;

-- Per-participant password gate (populate participant_passwords first)
DROP POLICY IF EXISTS "Allow all operations on submissions" ON submissions;
DROP POLICY IF EXISTS "Enable read access for all users" ON submissions;
DROP POLICY IF EXISTS "Enable insert access for all users" ON submissions;
DROP POLICY IF EXISTS "Enable insert access with shared password" ON submissions;
DROP POLICY IF EXISTS "Enable delete access for all users" ON submissions;
CREATE POLICY "Enable read access for all users" ON submissions
FOR SELECT USING (true);
CREATE POLICY "Enable insert access with participant password" ON submissions
FOR INSERT WITH CHECK (public.verify_submission_password(participant_name, password));
CREATE POLICY "Enable delete access for all users" ON submissions
FOR DELETE USING (true);

-- Optional: scrub stored password after insert to avoid exposing it in reads
CREATE OR REPLACE FUNCTION public.scrub_submission_password()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.password = NULL;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS scrub_submission_password ON submissions;
CREATE TRIGGER scrub_submission_password
BEFORE INSERT ON submissions
FOR EACH ROW
EXECUTE FUNCTION public.scrub_submission_password();

-- Example inserts (replace with your real passwords)
-- INSERT INTO participant_passwords (participant_name, password) VALUES
-- ('Akshit', 'your-unique-password-1'),
-- ('Anand Patel', 'your-unique-password-2');

-- Grant necessary permissions
GRANT ALL ON submissions TO anon;
GRANT ALL ON submissions TO authenticated;
GRANT USAGE ON SEQUENCE submissions_id_seq TO anon;
GRANT USAGE ON SEQUENCE submissions_id_seq TO authenticated;
