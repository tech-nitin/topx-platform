import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { generateParticipantOptions } from "../lib/participants";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { toast } from "sonner";
import {
  Shield,
  RefreshCw,
  Users,
  Trophy,
} from "lucide-react";
import MatrixBackground from "./MatrixBackground";
import EventResetButton from "./EventResetButton";

interface Submission {
  id: number;
  participant_name?: string;
  team_id?: string;
  level: number | null;
  difficulty_rating: number | null;
  created_at: string;
}

export default function AdminPanel() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [lastSubmissionId, setLastSubmissionId] = useState<number>(0);
  const [selectedTeam, setSelectedTeam] = useState<string>("");

  const fetchSubmissions = async (showNewSubmissionToast = false) => {
    try {
      const { data, error } = await supabase
        .from("submissions")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        toast.error(`❌ Database error: ${error.message}`);
        return;
      }

      const normalized = (data || []).map((submission) => ({
        ...submission,
        team_id:
          (submission as any).team_id ||
          (submission as any).participant_name ||
          "",
      }));

      const filtered = normalized.filter((submission) => submission.team_id !== "999");

      if (
        showNewSubmissionToast &&
        filtered.length > 0 &&
        submissions.length > 0 &&
        filtered[0].id > lastSubmissionId
      ) {
        toast.success(`🎉 New submission from ${filtered[0].team_id}!`);
        setLastSubmissionId(filtered[0].id);
      } else if (filtered.length > 0) {
        setLastSubmissionId(filtered[0].id);
      }

      setSubmissions(filtered);
      setLastUpdate(new Date());
    } catch (err: any) {
      toast.error(`❌ Network error: ${err.message || err}`);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
    const interval = setInterval(() => fetchSubmissions(true), 3000);
    return () => clearInterval(interval);
  }, []);

  const handleResetComplete = () => {
    setSubmissions([]);
    setLastSubmissionId(0);
    setTimeout(() => fetchSubmissions(), 1000);
  };

  const teamOptions = generateParticipantOptions();

  const teamStats = Array.from(
    submissions.reduce((map, sub) => {
      const key = sub.team_id || "";
      const existing = map.get(key) || {
        submissions: 0,
        lastSubmission: sub.created_at,
        avgRating: 0,
      };
      const submissionsCount = existing.submissions + 1;
      const rating = sub.difficulty_rating || 0;
      const avgRating = (existing.avgRating * existing.submissions + rating) / submissionsCount;
      map.set(key, {
        submissions: submissionsCount,
        lastSubmission: sub.created_at,
        avgRating,
      });
      return map;
    }, new Map<string, { submissions: number; lastSubmission: string; avgRating: number }>())
  )
    .map(([teamId, stats]) => ({ teamId, ...stats }))
    .sort((a, b) => {
      if (b.submissions !== a.submissions) return b.submissions - a.submissions;
      return new Date(b.lastSubmission).getTime() - new Date(a.lastSubmission).getTime();
    });

  const selectedTeamDetails = (() => {
    if (!selectedTeam) return null;
    const teamSubmissions = submissions.filter((sub) => sub.team_id === selectedTeam);
    if (teamSubmissions.length === 0) return null;
    const avgRating =
      teamSubmissions.reduce((sum, sub) => sum + (sub.difficulty_rating || 0), 0) /
      teamSubmissions.length;
    return {
      totalSubmissions: teamSubmissions.length,
      averageRating: avgRating.toFixed(1),
      latest: teamSubmissions[0].created_at,
    };
  })();

  const formatTime = (dateString: string) => new Date(dateString).toLocaleTimeString();

  return (
    <div className="min-h-screen bg-background terminal-bg p-4">
      <MatrixBackground />
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Shield className="text-primary" size={32} />
            <div>
              <h1 className="text-3xl font-bold text-foreground">Admin Control Panel</h1>
              <p className="text-muted-foreground">Real-time submission monitoring</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right text-sm text-muted-foreground">
              <p>Last Update: {lastUpdate.toLocaleTimeString()}</p>
              <p>Total Submissions: {submissions.length}</p>
              <p className="flex items-center gap-1">
                <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
                Live Polling (3s)
              </p>
            </div>
            <div className="flex gap-2">
              <EventResetButton
                submissionCount={submissions.length}
                onResetComplete={handleResetComplete}
              />
              <Button onClick={() => fetchSubmissions()} disabled={isLoading} variant="outline">
                <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
                Refresh
              </Button>
            </div>
          </div>
        </div>

        {/* Submission Leaderboard */}
        <Card className="bg-card/80 border-border mb-6">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2">
              <Trophy size={20} />
              Submission Leaderboard
            </CardTitle>
            <p className="text-muted-foreground text-sm">Ranked by total submissions</p>
          </CardHeader>
          <CardContent>
            <div className="space-y-1 max-h-96 overflow-y-auto">
              {teamStats.map(({ teamId, submissions, lastSubmission, avgRating }, index) => (
                <div
                  key={teamId}
                  className={`p-3 rounded border flex items-center justify-between transition-colors hover:bg-muted/50 ${
                    index < 3 ? "border-primary/20 bg-primary/5" : "border-border bg-background/50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="text-lg font-medium text-muted-foreground min-w-[2rem]">
                      #{index + 1}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-foreground">{teamId}</span>
                        {index < 3 && (
                          <Badge variant="secondary" className="text-xs">
                            TOP 3
                          </Badge>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Last submission: {formatTime(lastSubmission)} · Avg rating: {avgRating.toFixed(1)}/5
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-right">
                    <div>
                      <div className="font-medium text-foreground">{submissions}</div>
                      <div className="text-xs text-muted-foreground">Submissions</div>
                    </div>
                  </div>
                </div>
              ))}
              {teamStats.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">No submissions yet</div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Team Details Dropdown */}
        <Card className="bg-card/80 border-border">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2">
              <Users size={20} />
              Participant Submission Details
            </CardTitle>
            <p className="text-muted-foreground text-sm">Select a name to view their stats</p>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Select value={selectedTeam} onValueChange={setSelectedTeam}>
                <SelectTrigger className="bg-input border-terminal-green-dim text-foreground">
                  <SelectValue placeholder="Select a participant" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-terminal-green-dim max-h-60">
                  {teamOptions.map((name) => {
                    const stats = teamStats.find((t) => t.teamId === name);
                    return (
                      <SelectItem key={name} value={name} className="text-foreground">
                        {name} {stats ? `(${stats.submissions} submissions)` : "(No submissions)"}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>

              {selectedTeamDetails && (
                <div className="mt-4 p-4 bg-muted/10 rounded-lg border border-border">
                  <div className="flex items-center gap-4 mb-4">
                    <h3 className="text-lg font-semibold text-foreground">{selectedTeam}</h3>
                    <Badge variant="outline">
                      {selectedTeamDetails.totalSubmissions} Submissions
                    </Badge>
                    <Badge variant="outline">Avg Rating: {selectedTeamDetails.averageRating}</Badge>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Latest submission: {formatTime(selectedTeamDetails.latest)}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
