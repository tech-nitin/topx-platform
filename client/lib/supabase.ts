import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://eokghydmxadrumbnwxym.supabase.co";
const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVva2doeWRteGFkcnVtYm53eHltIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM5ODg3NjUsImV4cCI6MjA3OTU2NDc2NX0.Tt65X2B4DY7GvusfogmPpE2wYS3vqh4MBX16v1hD7Qg";

export const supabase = createClient(supabaseUrl, supabaseKey);

export type Database = {
  public: {
    Tables: {
      submissions: {
        Row: {
          id: number;
          participant_name: string;
          team_id?: string; // legacy
          level: number | null;
          password?: string | null;
          difficulty_rating: number | null;
          submission_file_url: string | null;
          submission_file_name: string | null;
          created_at: string;
        };
        Insert: {
          participant_name: string;
          team_id?: string; // legacy
          level?: number | null;
          password?: string | null;
          difficulty_rating?: number | null;
          submission_file_url?: string | null;
          submission_file_name?: string | null;
        };
        Update: {
          participant_name?: string;
          team_id?: string; // legacy
          level?: number | null;
          password?: string | null;
          difficulty_rating?: number | null;
          submission_file_url?: string | null;
          submission_file_name?: string | null;
        };
      };
      participant_passwords: {
        Row: {
          participant_name: string;
          password: string;
          created_at: string;
        };
        Insert: {
          participant_name: string;
          password: string;
          created_at?: string;
        };
        Update: {
          participant_name?: string;
          password?: string;
          created_at?: string;
        };
      };
    };
  };
};
