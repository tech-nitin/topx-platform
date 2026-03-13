// import { useEffect, useState } from "react";
// import { supabase } from "../lib/supabase";
// import Layout from "@/components/Layout";
// import { Link } from "react-router-dom";

// export default function Problems() {

//   const [problems, setProblems] = useState<any[]>([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     fetchProblems();
//   }, []);

//   const fetchProblems = async () => {

//     const { data, error } = await supabase
//       .from("problems")
//       .select("*")
//       .order("created_at", { ascending: true });

//     if (error) {
//       console.log(error);
//       setLoading(false);
//       return;
//     }

//     setProblems(data || []);
//     setLoading(false);
//   };

//   return (
//     <Layout>

//       <div className="space-y-8">

//         {/* Page Header */}
//         <div>
//           <h1 className="text-4xl font-bold text-green-400">
//             Problems
//           </h1>

//           <p className="text-gray-400 mt-2">
//             Choose a challenge and start solving 🚀
//           </p>
//         </div>

//         {/* Content */}
//         {loading ? (
//           <p className="text-gray-400">Loading problems...</p>
//         ) : problems.length === 0 ? (
//           <p className="text-gray-400">No problems available.</p>
//         ) : (

//           <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">

//             <table className="w-full">

//               <thead className="bg-gray-800 text-gray-300">
//                 <tr>
//                   <th className="p-4 text-left">Problem</th>
//                   <th className="p-4 text-left">Difficulty</th>
//                 </tr>
//               </thead>

//               <tbody>

//                 {problems.map((problem) => (

//                   <tr
//                     key={problem.id}
//                     className="border-t border-gray-800 hover:bg-gray-800/40 transition"
//                   >

//                     <td className="p-4">

//                       <Link
//                         to={`/problems/${problem.id}`}
//                         className="text-green-400 hover:underline"
//                       >
//                         {problem.title}
//                       </Link>

//                     </td>

//                     <td className="p-4">

//                       <span
//                         className={`px-3 py-1 rounded text-sm font-semibold ${
//                           problem.difficulty === "Easy"
//                             ? "bg-green-900 text-green-400"
//                             : problem.difficulty === "Medium"
//                             ? "bg-yellow-900 text-yellow-400"
//                             : "bg-red-900 text-red-400"
//                         }`}
//                       >
//                         {problem.difficulty}
//                       </span>

//                     </td>

//                   </tr>

//                 ))}

//               </tbody>

//             </table>

//           </div>

//         )}

//       </div>

//     </Layout>
//   );
// }