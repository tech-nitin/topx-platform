import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children }: any) {

  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {

    const { data } = await supabase.auth.getUser();

    if (data.user) {
      setAuthenticated(true);
    }

    setLoading(false);
  };

  if (loading) return <div>Loading...</div>;

  if (!authenticated) {
    return <Navigate to="/login" />;
  }

  return children;
}