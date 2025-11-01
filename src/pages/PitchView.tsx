import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { ArrowLeft, Save, RefreshCw, Download, Share2, Loader2 } from "lucide-react";
import { exportPitchToPDF } from "@/lib/pdfExport";

interface PitchData {
  id: string;
  startup_name: string;
  tagline: string | null;
  elevator_pitch: string | null;
  problem_statement: string | null;
  solution_statement: string | null;
  target_audience: string | null;
  unique_value_proposition: string | null;
  hero_copy: string | null;
  color_palette: any;
  logo_concepts: string[] | null;
  language: string;
  tone: string;
  industry: string | null;
  original_idea: string;
  share_token: string;
}

const PitchView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pitch, setPitch] = useState<PitchData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/auth");
        return;
      }
      fetchPitch();
    };
    checkAuth();
  }, [id, navigate]);

  const fetchPitch = async () => {
    try {
      const { data, error } = await supabase
        .from("pitches")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      setPitch(data);
    } catch (error: any) {
      toast.error("Failed to load pitch");
      navigate("/dashboard");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!pitch) return;
    setIsSaving(true);

    try {
      const { error } = await supabase
        .from("pitches")
        .update({
          startup_name: pitch.startup_name,
          tagline: pitch.tagline,
          elevator_pitch: pitch.elevator_pitch,
          problem_statement: pitch.problem_statement,
          solution_statement: pitch.solution_statement,
          target_audience: pitch.target_audience,
          unique_value_proposition: pitch.unique_value_proposition,
          hero_copy: pitch.hero_copy,
        })
        .eq("id", id);

      if (error) throw error;
      toast.success("Pitch saved successfully!");
    } catch (error: any) {
      toast.error("Failed to save pitch");
    } finally {
      setIsSaving(false);
    }
  };

  const handleRegenerate = async () => {
    if (!pitch) return;
    setIsRegenerating(true);

    try {
      const { data, error } = await supabase.functions.invoke("generate-pitch", {
        body: {
          startupName: pitch.startup_name,
          idea: pitch.original_idea,
          industry: pitch.industry,
          tone: pitch.tone,
          language: pitch.language,
          existingPitchId: pitch.id,
        },
      });

      if (error) throw error;
      if (data.error) throw new Error(data.error);

      toast.success("Pitch regenerated!");
      fetchPitch();
    } catch (error: any) {
      toast.error("Failed to regenerate pitch");
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleShare = () => {
    const shareUrl = `${window.location.origin}/shared/${pitch?.share_token}`;
    navigator.clipboard.writeText(shareUrl);
    toast.success("Share link copied to clipboard!");
  };

  const handleExportPDF = () => {
    if (!pitch) return;
    try {
      exportPitchToPDF(pitch);
      toast.success("PDF downloaded successfully!");
    } catch (error) {
      toast.error("Failed to export PDF");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!pitch) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
      <nav className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard")}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Dashboard
            </Button>
            <h1 className="text-xl font-bold">{pitch.startup_name}</h1>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button variant="outline" size="sm" onClick={handleShare}>
              <Share2 className="w-4 h-4 mr-2" />
              Share
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportPDF}>
              <Download className="w-4 h-4 mr-2" />
              Export PDF
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRegenerate}
              disabled={isRegenerating}
            >
              {isRegenerating ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4 mr-2" />
              )}
              Regenerate
            </Button>
            <Button size="sm" onClick={handleSave} disabled={isSaving}>
              {isSaving ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              Save
            </Button>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8 max-w-4xl space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Startup Name & Tagline</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Startup Name</Label>
              <Input
                value={pitch.startup_name}
                onChange={(e) =>
                  setPitch({ ...pitch, startup_name: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Tagline</Label>
              <Input
                value={pitch.tagline || ""}
                onChange={(e) => setPitch({ ...pitch, tagline: e.target.value })}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Elevator Pitch</CardTitle>
            <CardDescription>A concise summary of your startup</CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              value={pitch.elevator_pitch || ""}
              onChange={(e) =>
                setPitch({ ...pitch, elevator_pitch: e.target.value })
              }
              rows={4}
              className="resize-none"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Problem Statement</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              value={pitch.problem_statement || ""}
              onChange={(e) =>
                setPitch({ ...pitch, problem_statement: e.target.value })
              }
              rows={4}
              className="resize-none"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Solution Statement</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              value={pitch.solution_statement || ""}
              onChange={(e) =>
                setPitch({ ...pitch, solution_statement: e.target.value })
              }
              rows={4}
              className="resize-none"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Target Audience</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              value={pitch.target_audience || ""}
              onChange={(e) =>
                setPitch({ ...pitch, target_audience: e.target.value })
              }
              rows={3}
              className="resize-none"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Unique Value Proposition</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              value={pitch.unique_value_proposition || ""}
              onChange={(e) =>
                setPitch({ ...pitch, unique_value_proposition: e.target.value })
              }
              rows={3}
              className="resize-none"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Hero Copy</CardTitle>
            <CardDescription>Landing page headline content</CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              value={pitch.hero_copy || ""}
              onChange={(e) => setPitch({ ...pitch, hero_copy: e.target.value })}
              rows={3}
              className="resize-none"
            />
          </CardContent>
        </Card>

        {pitch.color_palette && (
          <Card>
            <CardHeader>
              <CardTitle>Color Palette</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2 flex-wrap">
                {(pitch.color_palette as string[]).map((color, index) => (
                  <div key={index} className="flex flex-col items-center gap-1">
                    <div
                      className="w-16 h-16 rounded-lg border"
                      style={{ backgroundColor: color }}
                    />
                    <span className="text-xs text-muted-foreground">{color}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {pitch.logo_concepts && pitch.logo_concepts.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Logo Concepts</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {pitch.logo_concepts.map((concept, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span>{concept}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
      </main>

      <footer className="border-t bg-card/50 backdrop-blur-sm mt-12 py-8">
        <div className="container mx-auto px-4 text-center space-y-2">
          <p className="text-lg font-semibold text-foreground">
            PitchCraft isn't just an app — it's a startup accelerator 💫
          </p>
          <p className="text-muted-foreground">
            Through AI, students can shape their ideas and experience what it feels like to be professional founders.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default PitchView;