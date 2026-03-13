import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import Layout from "./Layout";
import { updateLeaderboard } from "../lib/updateLeaderboard";

export default function AdminPanel() {

  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAdmin();
  }, []);

  const checkAdmin = async () => {

    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;

    if (!user) {
      setIsAdmin(false);
      return;
    }

    const { data, error } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (error) {
      console.log(error);
      setIsAdmin(false);
      return;
    }

    if (data?.role === "admin") {
      setIsAdmin(true);
      fetchSubmissions();
    } else {
      setIsAdmin(false);
    }
  };

  const fetchSubmissions = async () => {

    const { data, error } = await supabase
      .from("submissions")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.log(error);
      setLoading(false);
      return;
    }

    setSubmissions(data || []);
    setLoading(false);
  };

  const reviewSubmission = async (
    id: string,
    score: number,
    difficulty: number
  ) => {

    const { error } = await supabase
      .from("submissions")
      .update({
        score: score,
        difficulty_rating: difficulty
      })
      .eq("id", id);

    if (error) {
      alert("Failed to update submission");
      return;
    }

    await updateLeaderboard();

    fetchSubmissions();
  };

  if (isAdmin === null) {
    return (
      <Layout>
        <p className="text-gray-400">Checking permissions...</p>
      </Layout>
    );
  }

  if (!isAdmin) {
    return (
      <Layout>
        <h1 className="text-red-500 text-xl">Access Denied</h1>
      </Layout>
    );
  }

  return (
    <Layout>

      <div className="space-y-8">

        <h1 className="text-4xl text-green-400 font-bold">
          Admin Submission Review
        </h1>

        {loading ? (
          <p className="text-gray-400">Loading submissions...</p>
        ) : (

          <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">

            <table className="w-full">

              <thead className="bg-gray-800 text-gray-300">
                <tr>
                  <th className="p-4">Participant</th>
                  <th>Problem</th>
                  <th>File</th>
                  <th>Score</th>
                  <th>Difficulty</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>

                {submissions.map((sub) => {

                  let score = sub.score ?? 0;
                  let difficulty = sub.difficulty_rating ?? 1;

                  return (

                    <tr
                      key={sub.id}
                      className="border-t border-gray-800 hover:bg-gray-800/40"
                    >

                      <td className="p-4">{sub.participant_name}</td>

                      <td>{sub.problem_name}</td>

                      <td>
                        <a
                          href={sub.submission_file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-green-400 hover:underline"
                        >
                          View PDF
                        </a>
                      </td>

                      <td>
                        <input
                          type="number"
                          defaultValue={score}
                          className="bg-gray-800 border border-gray-700 rounded px-2 py-1 w-20"
                          onChange={(e) =>
                            (score = Number(e.target.value))
                          }
                        />
                      </td>

                      <td>
                        <input
                          type="number"
                          step="0.1"
                          defaultValue={difficulty}
                          className="bg-gray-800 border border-gray-700 rounded px-2 py-1 w-20"
                          onChange={(e) =>
                            (difficulty = Number(e.target.value))
                          }
                        />
                      </td>

                      <td>
                        <button
                          onClick={() =>
                            reviewSubmission(sub.id, score, difficulty)
                          }
                          className="bg-green-500 hover:bg-green-600 px-3 py-1 rounded text-black font-semibold"
                        >
                          Save
                        </button>
                      </td>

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