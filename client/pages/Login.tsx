import { useState } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      alert(error.message);
      return;
    }

    alert("Login successful!");
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen grid grid-cols-2 bg-black text-white">

      {/* LEFT SIDE */}
      <div className="flex flex-col justify-center items-center bg-gradient-to-br from-green-900 to-black p-12">

        <h1 className="text-5xl font-bold text-green-400 mb-6">
          TopX
        </h1>

        <p className="text-gray-300 text-center max-w-md leading-relaxed">
          A competitive programming platform where developers solve
          challenges, improve algorithms, and compete on the leaderboard.
        </p>

      </div>

      {/* RIGHT SIDE */}
      <div className="flex items-center justify-center">

        <form
          onSubmit={handleLogin}
          className="bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 p-10 rounded-xl w-96 space-y-5"
        >

          <h2 className="text-green-400 text-2xl text-center font-bold">
            Welcome Back
          </h2>

          <p className="text-gray-400 text-center text-sm">
            Login to continue solving problems
          </p>

          <input
            type="email"
            placeholder="Email"
            className="w-full p-3 bg-gray-800 border border-gray-700 rounded text-white"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            className="w-full p-3 bg-gray-800 border border-gray-700 rounded text-white"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            type="submit"
            className="w-full bg-green-500 hover:bg-green-600 transition text-black font-bold py-3 rounded"
          >
            Login
          </button>

          <p className="text-center text-sm text-gray-400">
            Don't have an account?{" "}
            <Link to="/signup" className="text-green-400 hover:underline">
              Sign up
            </Link>
          </p>

        </form>

      </div>

    </div>
  );
}