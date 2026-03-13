import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import Layout from "@/components/Layout";

interface Leader {
  id?: string;
  name: string;
  score: number;
  avg_difficulty: number | null;
  submissions: number;
}

export default function Leaderboard() {

  const [leaders, setLeaders] = useState<Leader[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    checkAdmin();
    fetchLeaderboard();
  }, []);

  const checkAdmin = async () => {

    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;

    if (!user) return;

    const { data } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (data?.role === "admin") {
      setIsAdmin(true);
    }
  };

  const fetchLeaderboard = async () => {

    const { data, error } = await supabase
      .from("leaderboard")
      .select("*")
      .order("score", { ascending: false });

    if (error) {
      console.log(error);
      return;
    }

    setLeaders(data || []);
    setLoading(false);
  };

  const updateScore = async (id: string, newScore: number) => {

    const { error } = await supabase
      .from("leaderboard")
      .update({ score: newScore })
      .eq("id", id);

    if (error) {
      alert("Failed to update score");
      return;
    }

    fetchLeaderboard();
  };

  if (!isAdmin) {
    return (
      <Layout>
        <h1 className="text-red-500 text-xl">
          Access Denied
        </h1>
      </Layout>
    );
  }

  return (
    <Layout>

      <div className="space-y-8">

        <div>
          <h1 className="text-4xl font-bold text-green-400">
            Leaderboard (Admin)
          </h1>

          <p className="text-gray-400 mt-2">
            Manage participant scores manually.
          </p>
        </div>

        {loading ? (
          <p className="text-gray-400">Loading leaderboard...</p>
        ) : (

          <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">

            <table className="w-full">

              <thead className="bg-gray-800 text-gray-300">
                <tr>
                  <th className="p-4">Rank</th>
                  <th>Name</th>
                  <th>Score</th>
                  <th>Avg Difficulty</th>
                  <th>Submissions</th>
                </tr>
              </thead>

              <tbody>

                {leaders.map((user, index) => {

                  let rankDisplay;

                  if (index === 0) rankDisplay = "🥇";
                  else if (index === 1) rankDisplay = "🥈";
                  else if (index === 2) rankDisplay = "🥉";
                  else rankDisplay = index + 1;

                  return (

                    <tr
                      key={user.id}
                      className="border-t border-gray-800 hover:bg-gray-800/40"
                    >

                      <td className="p-4">{rankDisplay}</td>

                      <td>{user.name}</td>

                      <td>

                        <input
                          type="number"
                          defaultValue={user.score}
                          className="bg-gray-800 border border-gray-700 rounded px-2 py-1 w-20"
                          onBlur={(e) =>
                            updateScore(user.id!, Number(e.target.value))
                          }
                        />

                      </td>

                      <td>
                        {user.avg_difficulty
                          ? user.avg_difficulty.toFixed(2)
                          : "N/A"}
                      </td>

                      <td>{user.submissions}</td>

                    </tr>

                  );

                })}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </Layout>
  );
}