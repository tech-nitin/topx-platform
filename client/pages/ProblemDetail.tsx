// import { useEffect, useState } from "react";
// import { useParams, Link } from "react-router-dom";
// import { supabase } from "../lib/supabase";
// import Navbar from "./Navbar";

// export default function ProblemDetail() {

//   const { id } = useParams();
//   const [problem, setProblem] = useState<any>(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     if (id) {
//       fetchProblem();
//     }
//   }, [id]);

//   const fetchProblem = async () => {

//     const { data, error } = await supabase
//       .from("problems")
//       .select("*")
//       .eq("id", id)
//       .single();

//     if (error) {
//       console.log(error);
//       setLoading(false);
//       return;
//     }

//     setProblem(data);
//     setLoading(false);
//   };

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-black text-white">
//         <Navbar />
//         <div className="p-10">Loading problem...</div>
//       </div>
//     );
//   }

//   if (!problem) {
//     return (
//       <div className="min-h-screen bg-black text-white">
//         <Navbar />
//         <div className="p-10">Problem not found.</div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-black text-white">

//       <Navbar />

//       <div className="p-10">

//         <h1 className="text-3xl text-green-400 mb-4">
//           {problem.title}
//         </h1>

//         <p className="mb-6">
//           Difficulty: {problem.difficulty}
//         </p>

//         <div className="bg-gray-900 p-6 rounded-lg mb-6">
//           {problem.description}
//         </div>

//         <Link
//           to="/submit"
//           className="bg-green-500 text-black px-4 py-2 rounded"
//         >
//           Submit Solution
//         </Link>

//       </div>

//     </div>
//   );
// }