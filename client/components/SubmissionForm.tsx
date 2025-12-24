import { useMemo, useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Badge } from "./ui/badge";
import { supabase } from "../lib/supabase";
import { generateParticipantOptions } from "../lib/participants";
import { toast } from "sonner";
import { Terminal, Lock, Users, AlertCircle, FileUp } from "lucide-react";
import MatrixBackground from "./MatrixBackground";

export default function SubmissionForm() {
  const [participantName, setParticipantName] = useState("");
  const [participantSearch, setParticipantSearch] = useState("");
  const [submissionPassword, setSubmissionPassword] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastSubmission, setLastSubmission] = useState<{ time: string } | null>(
    null,
  );

  const participantOptions = generateParticipantOptions();
  const filteredParticipants = useMemo(() => {
    const query = participantSearch.trim().toLowerCase();
    if (!query) return participantOptions;
    return participantOptions.filter((name) =>
      name.toLowerCase().includes(query),
    );
  }, [participantOptions, participantSearch]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const normalizedPassword = submissionPassword.trim();

    if (!participantName || !selectedFile || !normalizedPassword) {
      toast.error(
        "Please select your name, enter your participant password, and upload a file",
      );
      return;
    }

    const isPdf = selectedFile.type === "application/pdf";
    const isImage = selectedFile.type.startsWith("image/");
    if (!isPdf && !isImage) {
      toast.error("Only PDF or image files are allowed");
      return;
    }

    setIsSubmitting(true);

    try {
      const { data: passwordValid, error: passwordError } =
        await supabase.rpc("verify_submission_password", {
          p_participant_name: participantName,
          p_password: normalizedPassword,
        });

      if (passwordError) {
        throw passwordError;
      }

      if (!passwordValid) {
        toast.error("Invalid password for the selected participant.");
        return;
      }

      const timestamp = Date.now();
      const path = `${participantName.replace(/\s+/g, "_")}/${timestamp}-${selectedFile.name}`;

      const { error: uploadError } = await supabase.storage
        .from("submissions")
        .upload(path, selectedFile, {
          contentType: selectedFile.type,
          upsert: true,
        });

      if (uploadError) {
        throw uploadError;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from("submissions").getPublicUrl(path);

      const { error } = await supabase.from("submissions").insert({
        participant_name: participantName,
        password: normalizedPassword,
        submission_file_url: publicUrl,
        submission_file_name: selectedFile.name,
        level: null,
        difficulty_rating: null,
      });

      if (error) {
        console.error("Submission error:", error);
        if (error.message.includes('relation "submissions" does not exist')) {
          toast.error(
            "❌ Database not set up! Please run the SQL setup script in Supabase first.",
          );
        } else if (error.message.includes("row-level security policy")) {
          toast.error("Invalid password for the selected participant.");
        } else if (error.message.includes("permission denied")) {
          toast.error(
            "❌ Database permissions issue. Check RLS policies in Supabase.",
          );
        } else if (error.message.includes("violates check constraint")) {
          toast.error("❌ Invalid data format. Please check your inputs.");
        } else {
          toast.error(`❌ Database error: ${error.message}`);
        }
      } else {
        toast.success("✅ Submission uploaded successfully! 🚀");
        setLastSubmission({ time: new Date().toLocaleTimeString() });
        setSelectedFile(null);
        setSubmissionPassword("");
      }
    } catch (error: any) {
      console.error("Submission error:", error);
      toast.error(
        `❌ Network error: ${error.message || "Please check your connection"}`,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background terminal-bg p-4">
      <MatrixBackground />
      <div className="max-w-md mx-auto pt-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Terminal className="text-terminal-green terminal-glow" size={32} />
            <h1 className="text-2xl font-bold terminal-text tracking-wider">
              TopX
            </h1>
          </div>
          <div className="mb-3">
            <p className="text-terminal-green-dim text-sm typing-animation font-mono">
              CRACK THE INPUT · BREAK THE PATTERN · CLAIM THE OUTPUT
            </p>
          </div>
          <div className="border border-terminal-green/30 rounded px-3 py-1 inline-block bg-terminal-green/5">
            <p className="text-terminal-green text-xs font-mono tracking-widest">
              &gt; A GDG EVENT &lt;
            </p>
          </div>
        </div>

        {lastSubmission && (
          <Card className="mb-6 bg-card/50 border-terminal-green terminal-glow">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Badge
                  variant="outline"
                  className="bg-terminal-green/20 text-terminal-green border-terminal-green"
                >
                  SUBMITTED
                </Badge>
                <span className="text-xs text-terminal-green-dim">
                  {lastSubmission.time}
                </span>
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="bg-card/80 border-terminal-green">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-terminal-green">
              <Lock size={20} />
              Submit Your SUBMISSION
            </CardTitle>
            <CardDescription className="text-terminal-green-dim">
              Select your name, enter your unique password, and upload your PDF or image file
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label
                  htmlFor="team"
                  className="text-terminal-green flex items-center gap-2"
                >
                  <Users size={16} />
                  Your Name
                </Label>
                <Select
                  value={participantName}
                  onValueChange={setParticipantName}
                >
                  <SelectTrigger className="bg-input border-terminal-green-dim text-foreground">
                    <SelectValue placeholder="Select your Name" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border-terminal-green-dim max-h-60 overflow-y-auto">
                    <div className="p-2">
                      <Input
                        type="text"
                        placeholder="Search names..."
                        value={participantSearch}
                        onChange={(e) => setParticipantSearch(e.target.value)}
                        onKeyDown={(e) => e.stopPropagation()}
                        className="bg-input border-terminal-green-dim text-foreground font-mono"
                      />
                    </div>
                    {filteredParticipants.length === 0 ? (
                      <div className="px-3 py-2 text-xs text-terminal-green-dim">
                        No matches found
                      </div>
                    ) : (
                      filteredParticipants.map((name) => (
                        <SelectItem
                          key={name}
                          value={name}
                          className="text-foreground"
                        >
                          {name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                {participantName && (
                  <div className="mt-2 p-2 bg-terminal-green/10 border border-terminal-green/30 rounded-md">
                    <p className="text-sm text-terminal-green font-medium">
                      Selected: {participantName}
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="submission-password"
                  className="text-terminal-green flex items-center gap-2"
                >
                  <Lock size={16} />
                  Participant Password
                </Label>
                <Input
                  id="submission-password"
                  type="password"
                  placeholder="Enter your unique password"
                  value={submissionPassword}
                  onChange={(e) => setSubmissionPassword(e.target.value)}
                  className="bg-input border-terminal-green-dim text-foreground font-mono"
                  autoComplete="off"
                />
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="submission"
                  className="text-terminal-green flex items-center gap-2"
                >
                  <FileUp size={16} />
                  Upload File
                </Label>
                <Input
                  id="submission"
                  type="file"
                  accept="application/pdf,image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    setSelectedFile(file);
                  }}
                  className="bg-input border-terminal-green-dim text-foreground font-mono"
                />
                <p className="text-xs text-terminal-green-dim flex items-center gap-1">
                  <AlertCircle size={12} />
                  Only PDF or image files are accepted. Max size 5 MB
                </p>
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground terminal-glow"
              >
                {isSubmitting ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    Uploading...
                  </div>
                ) : (
                  "Submit File"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="mt-6 text-center">
          <div className="border-t border-terminal-green/20 pt-4">
            <p className="text-xs text-terminal-green-dim font-mono">
              [🚀] TopX CHALLENGE [🚀]
            </p>
            <p className="text-xs text-terminal-green-dim/70 mt-1 font-mono">
              Google Developer Groups · IET DAVV
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
