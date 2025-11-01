import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles } from "lucide-react";

interface PitchData {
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
}

const SharedPitch = () => {
  const { token } = useParams();
  const [pitch, setPitch] = useState<PitchData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchSharedPitch = async () => {
      try {
        const { data, error } = await supabase
          .from("pitches")
          .select("*")
          .eq("share_token", token)
          .single();

        if (error) throw error;
        setPitch(data);
      } catch (error) {
        setError(true);
      } finally {
        setIsLoading(false);
      }
    };

    if (token) {
      fetchSharedPitch();
    }
  }, [token]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-hero">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-foreground"></div>
      </div>
    );
  }

  if (error || !pitch) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-hero">
        <Card className="max-w-md mx-4">
          <CardContent className="py-12 text-center">
            <h2 className="text-2xl font-bold mb-2">Pitch Not Found</h2>
            <p className="text-muted-foreground">
              This pitch link may be invalid or has been deleted.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
      <nav className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-primary" />
          <h1 className="text-2xl font-bold">PitchCraft</h1>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8 max-w-4xl space-y-6">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">{pitch.startup_name}</h1>
          {pitch.tagline && (
            <p className="text-xl text-muted-foreground">{pitch.tagline}</p>
          )}
        </div>

        {pitch.elevator_pitch && (
          <Card>
            <CardHeader>
              <CardTitle>Elevator Pitch</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap">{pitch.elevator_pitch}</p>
            </CardContent>
          </Card>
        )}

        {pitch.problem_statement && (
          <Card>
            <CardHeader>
              <CardTitle>Problem Statement</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap">{pitch.problem_statement}</p>
            </CardContent>
          </Card>
        )}

        {pitch.solution_statement && (
          <Card>
            <CardHeader>
              <CardTitle>Solution Statement</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap">{pitch.solution_statement}</p>
            </CardContent>
          </Card>
        )}

        {pitch.target_audience && (
          <Card>
            <CardHeader>
              <CardTitle>Target Audience</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap">{pitch.target_audience}</p>
            </CardContent>
          </Card>
        )}

        {pitch.unique_value_proposition && (
          <Card>
            <CardHeader>
              <CardTitle>Unique Value Proposition</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap">{pitch.unique_value_proposition}</p>
            </CardContent>
          </Card>
        )}

        {pitch.hero_copy && (
          <Card>
            <CardHeader>
              <CardTitle>Hero Copy</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap">{pitch.hero_copy}</p>
            </CardContent>
          </Card>
        )}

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

        <div className="text-center text-sm text-muted-foreground mt-8">
          <p>Generated with {pitch.language === "ur" ? "Roman Urdu" : "English"}</p>
        </div>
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

export default SharedPitch;