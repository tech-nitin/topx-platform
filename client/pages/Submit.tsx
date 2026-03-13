import { useState } from "react";
import { supabase } from "../lib/supabase";
import { updateLeaderboard } from "../lib/updateLeaderboard";
import Layout from "@/components/Layout";

export default function Submit() {

  const [file, setFile] = useState<File | null>(null);
  const [problem, setProblem] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!problem.trim()) {
      alert("Please enter problem name");
      return;
    }

    if (!file) {
      alert("Please upload a PDF solution");
      return;
    }

    if (file.type !== "application/pdf") {
      alert("Only PDF files are allowed");
      return;
    }

    setLoading(true);

    try {

      const { data: userData } = await supabase.auth.getUser();
      const user = userData.user;

      if (!user) {
        alert("You must be logged in");
        setLoading(false);
        return;
      }

      const filePath = `solutions/${user.id}_${Date.now()}_${file.name}`;

      const { error: uploadError } = await supabase.storage
        .from("submissions")
        .upload(filePath, file);

      if (uploadError) {
        alert(uploadError.message);
        setLoading(false);
        return;
      }

      const { data } = supabase.storage
        .from("submissions")
        .getPublicUrl(filePath);

      const fileUrl = data.publicUrl;

      const { error: insertError } = await supabase
        .from("submissions")
        .insert({
          participant_name: user.email,
          problem_name: problem,
          submission_file_url: fileUrl,
          score: 100,
          difficulty_rating: 1,
          status: "accepted"
        });

      if (insertError) {
        alert(insertError.message);
        setLoading(false);
        return;
      }

      // ⭐ Automatically update leaderboard
      await updateLeaderboard();

      alert("Submission uploaded successfully!");

      setProblem("");
      setFile(null);

    } catch (err) {
      console.error(err);
      alert("Submission failed");
    }

    setLoading(false);
  };

  return (
    <Layout>

      <div className="max-w-xl mx-auto space-y-8">

        {/* Page Header */}
        <div>
          <h1 className="text-4xl font-bold text-green-400">
            Submit Solution
          </h1>

          <p className="text-gray-400 mt-2">
            Upload your solution and compete on the leaderboard.
          </p>
        </div>

        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          className="bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 rounded-xl p-8 space-y-6 shadow-lg"
        >

          {/* Problem Input */}
          <div>
            <label className="block text-gray-400 mb-2">
              Problem Name
            </label>

            <input
              type="text"
              placeholder="Example: Graph Shortest Path"
              className="w-full p-3 bg-gray-800 border border-gray-700 rounded text-white focus:outline-none focus:border-green-400"
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
              required
            />
          </div>

          {/* File Upload */}
          <div>
            <label className="block text-gray-400 mb-2">
              Upload PDF Solution
            </label>

            <input
              type="file"
              accept=".pdf"
              className="w-full text-gray-300"
              onChange={(e) =>
                setFile(e.target.files ? e.target.files[0] : null)
              }
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-500 hover:bg-green-600 transition text-black font-bold py-3 rounded-lg"
          >
            {loading ? "Uploading..." : "Submit Solution"}
          </button>

        </form>

      </div>

    </Layout>
  );
}