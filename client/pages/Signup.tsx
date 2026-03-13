import { useState } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate, Link } from "react-router-dom";

export default function Signup() {

  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);

    try {

      const { data, error } = await supabase.auth.signUp({
        email,
        password
      });

      if (error) {
        alert(error.message);
        setLoading(false);
        return;
      }

      const user = data.user;

      if (user) {

        const { error: profileError } = await supabase
          .from("profiles")
          .insert({
            id: user.id,
            name: name,
            email: email,
            role: "participant"
          });

        if (profileError) {
          console.log(profileError);
        }
      }

      alert("Account created successfully!");
      navigate("/login");

    } catch (err) {
      console.error(err);
      alert("Signup failed");
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex bg-black text-white">

      {/* Left Side Branding */}
      <div className="hidden lg:flex flex-col justify-center items-center w-1/2 bg-gradient-to-br from-green-900 to-black p-12">

        <h1 className="text-5xl font-bold text-green-400 mb-6">
          TopX
        </h1>

        <p className="text-gray-300 text-lg text-center max-w-md">
          A competitive programming platform where developers solve
          challenges, improve algorithms, and compete on the leaderboard.
        </p>

      </div>

      {/* Right Side Form */}
      <div className="flex items-center justify-center w-full lg:w-1/2 p-8">

        <div className="w-full max-w-md">

          <h2 className="text-3xl font-bold text-green-400 mb-2">
            Create Account
          </h2>

          <p className="text-gray-400 mb-6">
            Join TopX and start solving problems.
          </p>

          <form
            onSubmit={handleSignup}
            className="bg-gray-900 border border-green-900 rounded-xl p-8 space-y-5"
          >

            <input
              type="text"
              placeholder="Full Name"
              className="w-full p-3 bg-gray-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <input
              type="email"
              placeholder="Email"
              className="w-full p-3 bg-gray-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <input
              type="password"
              placeholder="Password"
              className="w-full p-3 bg-gray-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-500 hover:bg-green-600 transition font-semibold text-black py-3 rounded-lg"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>

          </form>

          <p className="text-center text-gray-400 text-sm mt-6">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-green-400 hover:underline"
            >
              Login
            </Link>
          </p>

        </div>

      </div>

    </div>
  );
}