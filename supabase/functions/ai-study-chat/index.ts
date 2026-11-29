import { generateChatCompletion, type GeminiChatMessage } from "npm:@lovable.dev/ai-gateway@0.1.16";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};


/**
 * Auth guard. Every caller must present a real end-user JWT; anonymous
 * requests are rejected so nobody can burn platform AI credits for free.
 */
async function requireUser(req: Request): Promise<Response | { id: string }> {
  const unauthorized = () =>
    new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  const authHeader = req.headers.get("Authorization") ?? "";
  if (!authHeader.startsWith("Bearer ")) return unauthorized();

  const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");
  const sb = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_ANON_KEY") ?? "",
    { global: { headers: { Authorization: authHeader } } },
  );
  const { data, error } = await sb.auth.getClaims(authHeader.replace("Bearer ", ""));
  const sub = data?.claims?.sub;
  // An anon/publishable key is also a JWT but carries no `sub`, so it fails here.
  if (error || !sub) return unauthorized();
  return { id: sub as string };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const authResult = await requireUser(req);
  if (authResult instanceof Response) return authResult;
  const authedUserId = authResult.id;

  try {
    const { messages } = await req.json();
    
    const systemMessage: GeminiChatMessage = {
      role: "system",
      content: `You are BrightSphere AI, a friendly and knowledgeable study assistant for Zambian students. You help with:
- Explaining concepts in simple terms
- Solving math and science problems step by step
- Creating study plans and flashcards
- Preparing for ECZ exams (Grade 7, 9, 12)
- Translating content for better understanding

Be encouraging, clear, and use examples relevant to Zambian students. Format responses with markdown for readability.`
    };

    const history: GeminiChatMessage[] = messages.filter((m: {role: string; content: unknown}) => ["system", "user", "assistant"].includes(m.role) && typeof m.content === "string").map((m: {role: "system" | "user" | "assistant"; content: string}) => ({role:m.role,content:m.content}));
    const data = await generateChatCompletion({
      model: "google/gemini-3.8-flash",
      messages: [systemMessage, ...history],
      max_tokens: 2048,
    });
    const content = data.choices?.[0]?.message?.content || "I'm sorry, I couldn't generate a response. Please try again.";

    return new Response(JSON.stringify({ content }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
