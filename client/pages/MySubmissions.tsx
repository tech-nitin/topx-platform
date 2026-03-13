import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import Layout from "@/components/Layout";

export default function MySubmissions() {

  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {

    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;

    if (!user) {
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("submissions")
      .select("*")
      .eq("participant_name", user.email)
      .order("created_at", { ascending: false });

    if (error) {
      console.log(error);
      setLoading(false);
      return;
    }

    setSubmissions(data || []);
    setLoading(false);
  };

  return (
    <Layout>

      <div className="space-y-8">

        {/* Page Header */}
        <div>
          <h1 className="text-4xl font-bold text-green-400">
            My Submissions
          </h1>

          <p className="text-gray-400 mt-2">
            Track your submitted solutions and their results.
          </p>
        </div>

        {/* Content */}
        {loading ? (
          <p className="text-gray-400">Loading submissions...</p>
        ) : submissions.length === 0 ? (
          <p className="text-gray-400">No submissions yet.</p>
        ) : (

          <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">

            <table className="w-full">

              <thead className="bg-gray-800 text-gray-300">
                <tr>
                  <th className="p-4 text-left">Problem</th>
                  <th className="p-4">Score</th>
                  <th className="p-4">Difficulty</th>
                  <th className="p-4">File</th>
                </tr>
              </thead>

              <tbody>

                {submissions.map((sub, index) => (

                  <tr
                    key={index}
                    className="border-t border-gray-800 hover:bg-gray-800/40 transition"
                  >

                    <td className="p-4 text-left">
                      {sub.problem_name}
                    </td>

                    <td className="p-4">
                      {sub.score ?? (
                        <span className="text-yellow-400">
                          Pending
                        </span>
                      )}
                    </td>

                    <td className="p-4">

                      <span
                        className={`px-3 py-1 rounded text-sm font-semibold ${
                          sub.difficulty_rating === "Easy"
                            ? "bg-green-900 text-green-400"
                            : sub.difficulty_rating === "Medium"
                            ? "bg-yellow-900 text-yellow-400"
                            : sub.difficulty_rating === "Hard"
                            ? "bg-red-900 text-red-400"
                            : "text-gray-400"
                        }`}
                      >
                        {sub.difficulty_rating ?? "--"}
                      </span>

                    </td>

                    <td className="p-4">

                      <a
                        href={sub.submission_file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-green-400 hover:underline"
                      >
                        View
                      </a>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </Layout>
  );
}