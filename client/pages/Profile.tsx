import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import Layout from "@/components/Layout";

export default function Profile() {

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [rank, setRank] = useState<number | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [submissions, setSubmissions] = useState<number | null>(null);
  const [difficulty, setDifficulty] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {

    try {

      const { data: userData } = await supabase.auth.getUser();
      const user = userData.user;

      if (!user) {
        setLoading(false);
        return;
      }

      setEmail(user.email || "");

      const { data: profile } = await supabase
        .from("profiles")
        .select("name")
        .eq("id", user.id)
        .single();

      if (profile) setName(profile.name);

      const { data: leaderboard } = await supabase
        .from("leaderboard")
        .select("*")
        .order("score", { ascending: false });

      if (!leaderboard) {
        setLoading(false);
        return;
      }

      const index = leaderboard.findIndex(
        (u: any) => u.name === profile?.name
      );

      if (index !== -1) {

        const stats = leaderboard[index];

        setRank(index + 1);
        setScore(stats.score);
        setSubmissions(stats.submissions);
        setDifficulty(stats.avg_difficulty);

      }

      setLoading(false);

    } catch (err) {
      console.log(err);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <p className="text-gray-400">Loading profile...</p>
      </Layout>
    );
  }

  return (
    <Layout>

      <div className="space-y-8">

        {/* Page Header */}
        <div>
          <h1 className="text-4xl font-bold text-green-400">
            Profile
          </h1>

          <p className="text-gray-400 mt-2">
            View your coding stats and account details.
          </p>
        </div>

        {/* Profile Card */}
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 p-8 rounded-xl max-w-lg space-y-4 shadow-lg">

          <p>
            <span className="text-green-400 font-semibold">Name:</span>{" "}
            {name}
          </p>

          <p>
            <span className="text-green-400 font-semibold">Email:</span>{" "}
            {email}
          </p>

          <p>
            <span className="text-green-400 font-semibold">Rank:</span>{" "}
            {rank ?? "--"}
          </p>

          <p>
            <span className="text-green-400 font-semibold">Score:</span>{" "}
            {score ?? "--"}
          </p>

          <p>
            <span className="text-green-400 font-semibold">Submissions:</span>{" "}
            {submissions ?? "--"}
          </p>

          <p>
            <span className="text-green-400 font-semibold">Avg Difficulty:</span>{" "}
            {difficulty ? difficulty.toFixed(2) : "--"}
          </p>

        </div>

      </div>

    </Layout>
  );
}