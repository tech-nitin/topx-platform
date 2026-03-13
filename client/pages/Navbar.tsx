import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";

export default function Navbar() {

  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  return (
    <nav className="flex justify-between items-center px-10 py-5 border-b border-gray-800 bg-black">

      <h1 className="text-green-400 text-2xl font-bold">
        TopX
      </h1>

      <div className="flex gap-8 items-center text-gray-300">

        <Link to="/dashboard" className="hover:text-green-400">
          Dashboard
        </Link>

        {/* <Link to="/problems" className="hover:text-green-400">
          Problems
        </Link> */}

        <Link to="/submit" className="hover:text-green-400">
          Submit
        </Link>

        <Link to="/profile" className="hover:text-green-400">
          Profile
        </Link>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-600 text-white px-4 py-1 rounded"
        >
          Logout
        </button>

      </div>

    </nav>
  );
}