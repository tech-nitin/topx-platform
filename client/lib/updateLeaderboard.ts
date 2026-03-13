import { supabase } from "./supabase";

export async function updateLeaderboard() {

  const { data: submissions, error } = await supabase
    .from("submissions")
    .select("*");

  if (error || !submissions) {
    console.log(error);
    return;
  }

  const leaderboard: any = {};

  submissions.forEach((sub: any) => {

    if (!sub.score) return;

    const name = sub.participant_name;

    if (!leaderboard[name]) {
      leaderboard[name] = {
        name: name,
        score: 0,
        submissions: 0,
        difficulty_total: 0,
      };
    }

    leaderboard[name].score += sub.score;
    leaderboard[name].submissions += 1;
    leaderboard[name].difficulty_total += sub.difficulty_rating || 0;

  });

  const finalData = Object.values(leaderboard).map((user: any) => ({
    name: user.name,
    score: user.score,
    submissions: user.submissions,
    avg_difficulty: user.difficulty_total / user.submissions
  }));

  for (const user of finalData) {

    await supabase
      .from("leaderboard")
      .upsert(user, { onConflict: "name" });

  }

}