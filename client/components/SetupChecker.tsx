import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Alert, AlertDescription } from "./ui/alert";
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  Database,
  Loader2,
} from "lucide-react";

interface SetupStatus {
  database: "checking" | "success" | "error";
  table: "checking" | "success" | "error";
  permissions: "checking" | "success" | "error";
  data: "checking" | "success" | "error";
}

export default function SetupChecker() {
  const [status, setStatus] = useState<SetupStatus>({
    database: "checking",
    table: "checking",
    permissions: "checking",
    data: "checking",
  });
  const [participantName, setParticipantName] = useState("");
  const [submissionPassword, setSubmissionPassword] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [isRetrying, setIsRetrying] = useState(false);

  const checkSetup = async () => {
    setErrors([]);
    setStatus({
      database: "checking",
      table: "checking",
      permissions: "checking",
      data: "checking",
    });

    try {
      // Test 1: Database connection
      const { error: connError } = await supabase.auth.getSession();
      if (connError) {
        setStatus((prev) => ({ ...prev, database: "error" }));
        setErrors((prev) => [
          ...prev,
          `Database connection failed: ${connError.message}`,
        ]);
        return;
      }
      setStatus((prev) => ({ ...prev, database: "success" }));

      // Test 2: Table exists
      const { data, error: tableError } = await supabase
        .from("submissions")
        .select("count", { count: "exact" })
        .limit(0);

      if (tableError) {
        setStatus((prev) => ({ ...prev, table: "error" }));
        if (
          tableError.message.includes('relation "submissions" does not exist')
        ) {
          setErrors((prev) => [
            ...prev,
            'Table "submissions" does not exist. Please run the SQL setup script.',
          ]);
        } else {
          setErrors((prev) => [...prev, `Table error: ${tableError.message}`]);
        }
        return;
      }
      setStatus((prev) => ({ ...prev, table: "success" }));

      // Test 3: Insert permissions
      const normalizedName = participantName.trim();
      const normalizedPassword = submissionPassword.trim();
      let insertedId: number | null = null;

      if (!normalizedName || !normalizedPassword) {
        setStatus((prev) => ({ ...prev, permissions: "error" }));
        setErrors((prev) => [
          ...prev,
          "Insert permission check skipped. Enter the participant name and password above.",
        ]);
      } else {
        const testSubmission = {
          participant_name: normalizedName,
          level: 1,
          password: normalizedPassword,
          difficulty_rating: 5,
        };

        const { data: insertData, error: insertError } = await supabase
          .from("submissions")
          .insert(testSubmission)
          .select();

        if (insertError) {
          setStatus((prev) => ({ ...prev, permissions: "error" }));
          setErrors((prev) => [
            ...prev,
            `Insert permission error: ${insertError.message}`,
          ]);
          return;
        }
        setStatus((prev) => ({ ...prev, permissions: "success" }));
        insertedId = insertData?.[0]?.id ?? null;
      }

      // Clean up test data
      if (insertedId) {
        await supabase.from("submissions").delete().eq("id", insertedId);
      }

      // Test 4: Read existing data
      const { data: readData, error: readError } = await supabase
        .from("submissions")
        .select("*")
        .limit(5);

      if (readError) {
        setStatus((prev) => ({ ...prev, data: "error" }));
        setErrors((prev) => [...prev, `Read error: ${readError.message}`]);
        return;
      }

      setStatus((prev) => ({ ...prev, data: "success" }));
    } catch (error: any) {
      setErrors((prev) => [...prev, `Unexpected error: ${error.message}`]);
    }
  };

  useEffect(() => {
    checkSetup();
  }, []);

  const retrySetup = async () => {
    setIsRetrying(true);
    await checkSetup();
    setIsRetrying(false);
  };

  const getStatusIcon = (state: string) => {
    switch (state) {
      case "success":
        return <CheckCircle className="text-green-500" size={20} />;
      case "error":
        return <XCircle className="text-red-500" size={20} />;
      case "checking":
        return <Loader2 className="text-blue-500 animate-spin" size={20} />;
      default:
        return <AlertTriangle className="text-yellow-500" size={20} />;
    }
  };

  const allGood = Object.values(status).every((s) => s === "success");

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database size={24} />
            Database Setup Verification
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="setup-participant">Participant Name</Label>
            <Input
              id="setup-participant"
              type="text"
              placeholder="Enter a participant name"
              value={participantName}
              onChange={(e) => setParticipantName(e.target.value)}
              autoComplete="off"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="setup-password">Participant Password</Label>
            <Input
              id="setup-password"
              type="password"
              placeholder="Enter the participant password"
              value={submissionPassword}
              onChange={(e) => setSubmissionPassword(e.target.value)}
              autoComplete="off"
            />
            <p className="text-xs text-muted-foreground">
              Required to test insert permissions for that participant.
            </p>
          </div>
          <div className="grid gap-3">
            <div className="flex items-center justify-between p-3 border rounded">
              <span>Database Connection</span>
              {getStatusIcon(status.database)}
            </div>

            <div className="flex items-center justify-between p-3 border rounded">
              <span>Submissions Table</span>
              {getStatusIcon(status.table)}
            </div>

            <div className="flex items-center justify-between p-3 border rounded">
              <span>Insert Permissions</span>
              {getStatusIcon(status.permissions)}
            </div>

            <div className="flex items-center justify-between p-3 border rounded">
              <span>Data Access</span>
              {getStatusIcon(status.data)}
            </div>
          </div>

          <Button onClick={retrySetup} disabled={isRetrying} className="w-full">
            {isRetrying ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Checking...
              </>
            ) : (
              "Retry Setup Check"
            )}
          </Button>
        </CardContent>
      </Card>

      {errors.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-red-500">Setup Issues Found</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {errors.map((error, index) => (
                <Alert key={index} variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {allGood && (
        <Alert>
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>
            ✅ All checks passed! Your database is properly configured.
          </AlertDescription>
        </Alert>
      )}

      {!allGood && (
        <Card>
          <CardHeader>
            <CardTitle>Quick Fix Instructions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <p>
                <strong>1. Go to your Supabase dashboard:</strong>
              </p>
              <p className="font-mono text-xs bg-muted p-2 rounded">
                https://supabase.com/dashboard
              </p>

              <p>
                <strong>2. Open SQL Editor and run this script:</strong>
              </p>
              <div className="font-mono text-xs bg-muted p-2 rounded whitespace-pre-wrap">
{`-- Create submissions table
CREATE TABLE IF NOT EXISTS public.submissions (
    id BIGSERIAL PRIMARY KEY,
    participant_name TEXT NOT NULL,
    password TEXT,
    level INTEGER,
    submission_file_url TEXT,
    submission_file_name TEXT,
    difficulty_rating INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.submissions ADD COLUMN IF NOT EXISTS password TEXT;

-- Store unique passwords per participant
CREATE TABLE IF NOT EXISTS public.participant_passwords (
    participant_name TEXT PRIMARY KEY,
    password TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.participant_passwords ENABLE ROW LEVEL SECURITY;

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

-- Enable Row Level Security
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;

-- Create policies for public access
DROP POLICY IF EXISTS "Allow all operations on submissions" ON public.submissions;
DROP POLICY IF EXISTS "Enable read access for all users" ON public.submissions;
DROP POLICY IF EXISTS "Enable insert access for all users" ON public.submissions;
DROP POLICY IF EXISTS "Enable insert access with shared password" ON public.submissions;
DROP POLICY IF EXISTS "Enable insert access with participant password" ON public.submissions;
DROP POLICY IF EXISTS "Enable delete access for all users" ON public.submissions;
CREATE POLICY "Enable read access for all users" ON public.submissions
    FOR SELECT USING (true);

CREATE POLICY "Enable insert access with participant password" ON public.submissions
    FOR INSERT WITH CHECK (public.verify_submission_password(participant_name, password));

CREATE POLICY "Enable delete access for all users" ON public.submissions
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

DROP TRIGGER IF EXISTS scrub_submission_password ON public.submissions;
CREATE TRIGGER scrub_submission_password
BEFORE INSERT ON public.submissions
FOR EACH ROW
EXECUTE FUNCTION public.scrub_submission_password();

-- Insert participant passwords (examples)
-- INSERT INTO public.participant_passwords (participant_name, password) VALUES
-- ('Akshit', 'your-unique-password-1'),
-- ('Anand Patel', 'your-unique-password-2');

-- Grant permissions
GRANT ALL ON public.submissions TO anon;
GRANT ALL ON public.submissions TO authenticated;
GRANT USAGE ON SEQUENCE public.submissions_id_seq TO anon;
GRANT USAGE ON SEQUENCE public.submissions_id_seq TO authenticated;`}
              </div>

              <p>
                <strong>
                  3. Click "Run" and then retry the setup check above.
                </strong>
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
