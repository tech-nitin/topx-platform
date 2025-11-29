import { RequestHandler } from "express";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://eokghydmxadrumbnwxym.supabase.co";
const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVva2doeWRteGFkcnVtYm53eHltIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM5ODg3NjUsImV4cCI6MjA3OTU2NDc2NX0.Tt65X2B4DY7GvusfogmPpE2wYS3vqh4MBX16v1hD7Qg";

const supabase = createClient(supabaseUrl, supabaseKey);

const LEVEL_PASSWORDS = {
  1: "ZjLjTmM6FvvyRnrb2rfNWOZOTa6ip5If",
  2: "263JGJPfgU6LtdEvgfWU1XP5yac29mFx",
  3: "MNk8KNH3Usiio41PRUEoDFPqfxLPlSmx",
  4: "2WmrDFRmJIq3IPxneAaMGhap0pFhF3NJ",
  5: "4oQYVPkxZOOEOO5pTW81FB8j8lxXGUQw",
  6: "HWasnPhtq9AVKe0dmk45nxy20cvUa6EG",
  7: "morbNTDkSW6jIlUc0ymOdMaLnOlFVAaj",
  8: "dfwvzFQi4mU0wfNbFOe9RoWskMLg7eEc",
  9: "4CKMh1JI91bUIZZPXDqGanal4xvAg0JM",
  10: "FGUW5ilLVJrxX9kMYMmlN4MgbpfMiqey",
} as const;

function validatePassword(password: string): number | null {
  for (let level = 10; level >= 1; level--) {
    if (LEVEL_PASSWORDS[level as keyof typeof LEVEL_PASSWORDS] === password) {
      return level;
    }
  }
  return null;
}

export const handleSubmissions: RequestHandler = async (req, res) => {
  if (req.method === "GET") {
    try {
      const { data, error } = await supabase
        .from("submissions")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Supabase error:", error);
        return res.status(500).json({ error: "Failed to fetch submissions" });
      }

      res.json({ submissions: data || [] });
    } catch (error) {
      console.error("Server error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  } else if (req.method === "POST") {
    try {
      const {
        participant_name,
        submission_file_url,
        submission_file_name,
        difficulty_rating,
        level = null,
      } = req.body;

      if (!participant_name || !submission_file_url) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const { data, error } = await supabase
        .from("submissions")
        .insert({
          participant_name,
          submission_file_url,
          submission_file_name,
          level,
          difficulty_rating,
        })
        .select();

      if (error) {
        console.error("Supabase error:", error);
        return res.status(500).json({ error: "Failed to submit" });
      }

      res.json({ success: true, level, data: data?.[0] });
    } catch (error) {
      console.error("Server error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  } else {
    res.status(405).json({ error: "Method not allowed" });
  }
};
