import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { startupName, idea, industry, tone, language, existingPitchId } = await req.json();

    if (!idea) {
      return new Response(
        JSON.stringify({ error: "Idea is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY not configured");
      return new Response(
        JSON.stringify({ error: "AI service not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "No authorization header" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const systemPrompt = language === "ur"
      ? `You are PitchCraft AI, a Pakistani startup pitch generator. Generate responses in Roman Urdu (Urdu written in English letters). Be creative and culturally relevant. Always respond with proper JSON format.`
      : `You are PitchCraft AI, an expert startup pitch generator. Create compelling, professional startup pitches. Always respond with proper JSON format.`;

    const userPrompt = language === "ur"
      ? `Mujhe is startup idea ke liye ek complete pitch generate karo:

Idea: ${idea}
${startupName ? `Startup Name (optional): ${startupName}` : ""}
${industry ? `Industry: ${industry}` : ""}
Tone: ${tone}

Please create a detailed pitch in Roman Urdu with:
- Startup name (agar provide nahi kiya to creative naam suggest karo)
- Tagline (catchy aur memorable)
- Elevator pitch (2-3 sentences mein clear explanation)
- Problem statement (kya problem solve ho rahi hai)
- Solution statement (aapka solution kya hai)
- Target audience (kaun log use karenge)
- Unique value proposition (aap special kaise ho)
- Hero copy (landing page ke liye attractive headline)
- Color palette (5 hex colors suggest karo jo brand ke liye suitable hon)
- Logo concepts (3 creative logo ideas describe karo)

Response MUST be valid JSON in this exact format (with Roman Urdu content):
{
  "startup_name": "Creative Name",
  "tagline": "Catchy tagline in Roman Urdu",
  "elevator_pitch": "Clear explanation...",
  "problem_statement": "Problem description...",
  "solution_statement": "Solution description...",
  "target_audience": "Target audience...",
  "unique_value_proposition": "UVP...",
  "hero_copy": "Landing page headline...",
  "color_palette": ["#hex1", "#hex2", "#hex3", "#hex4", "#hex5"],
  "logo_concepts": ["Concept 1...", "Concept 2...", "Concept 3..."]
}`
      : `Create a complete startup pitch for this idea:

Idea: ${idea}
${startupName ? `Startup Name (optional): ${startupName}` : ""}
${industry ? `Industry: ${industry}` : ""}
Tone: ${tone}

Generate a professional pitch with:
- Startup name (if not provided, suggest a creative one)
- Tagline (catchy and memorable)
- Elevator pitch (2-3 sentences, clear and compelling)
- Problem statement (what problem are you solving)
- Solution statement (your unique solution)
- Target audience (who will use this)
- Unique value proposition (what makes you special)
- Hero copy (attractive landing page headline)
- Color palette (5 hex colors that fit the brand)
- Logo concepts (3 creative logo ideas)

Response MUST be valid JSON in this exact format:
{
  "startup_name": "Creative Name",
  "tagline": "Catchy tagline",
  "elevator_pitch": "Clear explanation...",
  "problem_statement": "Problem description...",
  "solution_statement": "Solution description...",
  "target_audience": "Target audience...",
  "unique_value_proposition": "UVP...",
  "hero_copy": "Landing page headline...",
  "color_palette": ["#hex1", "#hex2", "#hex3", "#hex4", "#hex5"],
  "logo_concepts": ["Concept 1...", "Concept 2...", "Concept 3..."]
}`;

    console.log("Calling Lovable AI with language:", language);

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.8,
        max_tokens: 2000,
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error("AI API Error:", aiResponse.status, errorText);
      
      if (aiResponse.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      if (aiResponse.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI service requires payment. Please contact support." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      return new Response(
        JSON.stringify({ error: "Failed to generate pitch" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const aiData = await aiResponse.json();
    console.log("AI Response received");

    let pitchContent: string = aiData.choices?.[0]?.message?.content || "{}";
    
    // Clean up markdown code blocks if present
    pitchContent = pitchContent.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    
    let parsedPitch;
    try {
      parsedPitch = JSON.parse(pitchContent);
    } catch (parseError) {
      console.error("Failed to parse AI response:", pitchContent);
      return new Response(
        JSON.stringify({ error: "Invalid AI response format" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const finalStartupName = parsedPitch.startup_name || startupName || "My Startup";

    if (existingPitchId) {
      const { error: updateError } = await supabaseClient
        .from("pitches")
        .update({
          startup_name: finalStartupName,
          tagline: parsedPitch.tagline,
          elevator_pitch: parsedPitch.elevator_pitch,
          problem_statement: parsedPitch.problem_statement,
          solution_statement: parsedPitch.solution_statement,
          target_audience: parsedPitch.target_audience,
          unique_value_proposition: parsedPitch.unique_value_proposition,
          hero_copy: parsedPitch.hero_copy,
          color_palette: parsedPitch.color_palette,
          logo_concepts: parsedPitch.logo_concepts,
        })
        .eq("id", existingPitchId);

      if (updateError) {
        console.error("Database update error:", updateError);
        return new Response(
          JSON.stringify({ error: "Failed to update pitch" }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      return new Response(
        JSON.stringify({ pitchId: existingPitchId, pitch: parsedPitch }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { data: pitch, error: insertError } = await supabaseClient
      .from("pitches")
      .insert({
        user_id: user.id,
        startup_name: finalStartupName,
        tagline: parsedPitch.tagline,
        elevator_pitch: parsedPitch.elevator_pitch,
        problem_statement: parsedPitch.problem_statement,
        solution_statement: parsedPitch.solution_statement,
        target_audience: parsedPitch.target_audience,
        unique_value_proposition: parsedPitch.unique_value_proposition,
        hero_copy: parsedPitch.hero_copy,
        color_palette: parsedPitch.color_palette,
        logo_concepts: parsedPitch.logo_concepts,
        language,
        tone,
        industry: industry || null,
        original_idea: idea,
      })
      .select()
      .single();

    if (insertError) {
      console.error("Database insert error:", insertError);
      return new Response(
        JSON.stringify({ error: "Failed to save pitch" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ pitchId: pitch.id, pitch: parsedPitch }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Unexpected error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});