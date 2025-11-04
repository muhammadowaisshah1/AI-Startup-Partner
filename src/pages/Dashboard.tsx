import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Plus, LogOut, Sparkles, Search, Trash2, ExternalLink } from "lucide-react";

interface Pitch {
  id: string;
  startup_name: string;
  tagline: string | null;
  industry: string | null;
  language: string;
  created_at: string;
  share_token: string;
}

const Dashboard = () => {
  const [pitches, setPitches] = useState<Pitch[]>([]);
  const [filteredPitches, setFilteredPitches] = useState<Pitch[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Subscribe to auth changes first
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        // Clear all state on logout/session end
        setPitches([]);
        setFilteredPitches([]);
        setUser(null);
        setSearchQuery("");
        setIsLoading(false);
        navigate("/auth");
      } else {
        // Clear previous data and load new user's data
        setPitches([]);
        setFilteredPitches([]);
        setUser(session.user);
        setIsLoading(true);
        // Fetch new user's data filtered by active user id
        fetchPitches(session.user.id);
      }
    });

    // Then check for an existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        setPitches([]);
        setFilteredPitches([]);
        setUser(null);
        setSearchQuery("");
        setIsLoading(false);
        navigate("/auth");
        return;
      }
      setUser(session.user);
      setIsLoading(true);
      fetchPitches(session.user.id);
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const fetchPitches = async (userId?: string) => {
    try {
      let query: any = supabase
        .from("pitches")
        .select("id, startup_name, tagline, industry, language, created_at, share_token")
        .order("created_at", { ascending: false });

      if (userId) {
        query = query.eq("user_id", userId);
      }

      const { data, error } = await query;

      if (error) throw error;
      setPitches(data || []);
      setFilteredPitches(data || []);
    } catch (error: any) {
      toast.error("Failed to load pitches");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (searchQuery) {
      const filtered = pitches.filter(
        (pitch) =>
          pitch.startup_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          pitch.tagline?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          pitch.industry?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredPitches(filtered);
    } else {
      setFilteredPitches(pitches);
    }
  }, [searchQuery, pitches]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/auth");
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase.from("pitches").delete().eq("id", id);
      if (error) throw error;
      toast.success("Pitch deleted successfully");
      fetchPitches(user?.id);
    } catch (error: any) {
      toast.error("Failed to delete pitch");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
      <nav className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-bold">PitchCraft</h1>
          </div>
          <Button variant="ghost" onClick={handleSignOut}>
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Your Pitches</h2>
          <p className="text-muted-foreground">
            {user?.email ? `Welcome back, ${user.email}!` : "Manage your startup pitches"}
          </p>
        </div>

        <div className="flex gap-4 mb-6 flex-col sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search pitches..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button onClick={() => navigate("/create")} className="gap-2">
            <Plus className="w-4 h-4" />
            New Pitch
          </Button>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          </div>
        ) : filteredPitches.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-12 text-center">
              <Sparkles className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">
                {searchQuery ? "No pitches found" : "No pitches yet"}
              </h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery
                  ? "Try a different search term"
                  : "Create your first AI-powered startup pitch"}
              </p>
              {!searchQuery && (
                <Button onClick={() => navigate("/create")}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Pitch
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPitches.map((pitch) => (
              <Card
                key={pitch.id}
                className="hover:shadow-lg transition-all cursor-pointer group"
                onClick={() => navigate(`/pitch/${pitch.id}`)}
              >
                <CardHeader>
                  <CardTitle className="flex items-start justify-between gap-2">
                    <span className="line-clamp-1">{pitch.startup_name}</span>
                    <span className="text-xs px-2 py-1 bg-primary/10 text-primary rounded-full shrink-0">
                      {pitch.language === "ur" ? "اردو" : "EN"}
                    </span>
                  </CardTitle>
                  <CardDescription className="line-clamp-2">
                    {pitch.tagline || "No tagline"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>{pitch.industry || "General"}</span>
                    <span>{new Date(pitch.created_at).toLocaleDateString()}</span>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={(e) => {
                        e.stopPropagation();
                        window.open(`/shared/${pitch.share_token}`, "_blank");
                      }}
                    >
                      <ExternalLink className="w-3 h-3 mr-1" />
                      Share
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm("Are you sure you want to delete this pitch?")) {
                          handleDelete(pitch.id);
                        }
                      }}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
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

export default Dashboard;