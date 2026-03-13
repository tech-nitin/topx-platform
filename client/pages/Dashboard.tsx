import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import Layout from "@/components/Layout";

export default function Dashboard() {

  const [name, setName] = useState("");
  const [rank, setRank] = useState<number | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [submissions, setSubmissions] = useState<number | null>(null);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {

    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;

    if (!user) return;

    const { data: profile } = await supabase
      .from("profiles")
      .select("name")
      .eq("id", user.id)
      .single();

    if (profile) setName(profile.name);

    const { data: leaderboard } = await supabase
      .from("leaderboard")
      .select("*");

    if (!leaderboard) return;

    const index = leaderboard.findIndex(
      (u: any) => u.name === profile?.name
    );

    if (index !== -1) {
      const stats = leaderboard[index];

      setRank(index + 1);
      setScore(stats.score);
      setSubmissions(stats.submissions);
    }
  };

  return (
    <Layout>

      {/* HEADER */}
      <div className="mb-10">
        <h1 className="text-4xl text-green-400 font-bold">
          Dashboard
        </h1>

        <p className="text-gray-400 mt-2">
          Welcome back {name || "Programmer"} 👋
        </p>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-3 gap-6">

        <div className="bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 p-6 rounded-xl">

          <p className="text-gray-400">Rank</p>

          <h2 className="text-3xl font-bold mt-2">
            {rank ?? "--"}
          </h2>

        </div>

        <div className="bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 p-6 rounded-xl">

          <p className="text-gray-400">Score</p>

          <h2 className="text-3xl font-bold mt-2">
            {score ?? "--"}
          </h2>

        </div>

        <div className="bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 p-6 rounded-xl">

          <p className="text-gray-400">Submissions</p>

          <h2 className="text-3xl font-bold mt-2">
            {submissions ?? "--"}
          </h2>

        </div>

      </div>

      {/* QUICK ACTIONS */}

      <div className="mt-12">

        <h2 className="text-xl text-green-400 mb-4">
          Quick Actions
        </h2>

        <div className="flex gap-4">

          <a
            href="/problems"
            className="bg-green-500 hover:bg-green-600 text-black px-5 py-3 rounded font-semibold"
          >
            Solve Problems
          </a>

          <a
            href="/submit"
            className="bg-gray-800 hover:bg-gray-700 border border-gray-700 px-5 py-3 rounded"
          >
            Submit Solution
          </a>

          <a
            href="/profile"
            className="bg-gray-800 hover:bg-gray-700 border border-gray-700 px-5 py-3 rounded"
          >
            View Profile
          </a>

        </div>

      </div>

    </Layout>
  );
}