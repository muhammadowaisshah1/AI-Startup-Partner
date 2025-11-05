import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Sparkles, Rocket, Zap, Target } from "lucide-react";
import CinematicThemeSwitcher from "@/components/ui/cinematic-theme-switcher";

const Index = () => {
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        navigate("/dashboard");
      }
    });
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gradient-hero flex flex-col">
      <nav className="container mx-auto px-4 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2 text-primary-foreground">
          <Sparkles className="w-8 h-8" />
          <span className="text-2xl font-bold">PitchCraft</span>
        </div>
        <div className="flex items-center gap-4">
          <CinematicThemeSwitcher />
          <Button variant="secondary" onClick={() => navigate("/auth")}>
            Get Started
          </Button>
        </div>
      </nav>

      <main className="flex-1 container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl md:text-7xl font-bold text-primary-foreground mb-6 animate-fade-in">
            Tumhara AI Startup Partner
          </h1>
          <p className="text-xl md:text-2xl text-primary-foreground/90 mb-12 animate-fade-in">
            Create professional startup pitches in minutes with AI-powered generation
          </p>
          <Button size="lg" variant="secondary" onClick={() => navigate("/auth")} className="animate-fade-in">
            <Rocket className="mr-2 h-5 w-5" />
            Start Creating
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24 max-w-5xl mx-auto">
          <div className="bg-card/80 backdrop-blur-sm rounded-lg p-6 text-center animate-fade-in">
            <Sparkles className="w-12 h-12 text-primary mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">AI-Powered</h3>
            <p className="text-muted-foreground">
              Generate complete pitches with names, taglines, and more
            </p>
          </div>
          <div className="bg-card/80 backdrop-blur-sm rounded-lg p-6 text-center animate-fade-in">
            <Zap className="w-12 h-12 text-primary mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Bilingual</h3>
            <p className="text-muted-foreground">
              English aur Roman Urdu dono mein pitches banao
            </p>
          </div>
          <div className="bg-card/80 backdrop-blur-sm rounded-lg p-6 text-center animate-fade-in">
            <Target className="w-12 h-12 text-primary mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Export & Share</h3>
            <p className="text-muted-foreground">
              Share pitches and export to PDF easily
            </p>
          </div>
        </div>
      </main>

      <footer className="bg-card/50 backdrop-blur-sm py-8 border-t border-primary-foreground/10">
        <div className="container mx-auto px-4 text-center space-y-2">
          <p className="text-lg font-semibold text-primary-foreground">
            PitchCraft isn't just an app — it's a startup accelerator 💫
          </p>
          <p className="text-primary-foreground/80">
            Through AI, students can shape their ideas and experience what it feels like to be professional founders.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
