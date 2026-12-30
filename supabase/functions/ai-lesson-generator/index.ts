import { streamChatCompletion } from "npm:@lovable.dev/ai-gateway@0.4.1";
import type {} from "../_shared/ai-gateway/models.d.ts";
import { lessonVariationEnabled } from "./variation.ts";
import { z } from "npm:zod@3.25.76";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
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
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });


  const authResult = await requireUser(req);
  if (authResult instanceof Response) return authResult;
  const authedUserId = authResult.id;
  try {
    const parsed = z.object({subject:z.string().max(500).optional(),grade:z.string().max(200).optional(),topic:z.string().max(500).optional(),duration:z.string().max(100).optional(),systemOverride:z.string().max(150000).optional(),jsonOnly:z.boolean().optional()}).safeParse(await req.json());
    if (!parsed.success) return new Response(JSON.stringify({error:"Check lesson request fields"}),{status:400,headers:{...corsHeaders,"Content-Type":"application/json"}});
    const { subject, grade, topic, duration, systemOverride, jsonOnly } = parsed.data;

    const systemPrompt = `You are an expert Zambian teacher and curriculum designer. You create detailed, ECZ-aligned (Examinations Council of Zambia) lesson plans.

Always structure your response with these sections:
1. **Lesson Title**
2. **Learning Objectives** (3-5 measurable objectives aligned to ECZ syllabus)
3. **Prerequisites** (what students should already know)
4. **Starter Activity** (5-10 min warm-up/engagement)
5. **Main Teaching Content** (detailed explanation with examples)
6. **Student Activities** (individual and group work)
7. **Assessment Questions** (5-10 questions of varying difficulty)
8. **Homework Assignment** (take-home practice)
9. **Resources Needed** (materials, textbooks, etc.)
10. **Differentiation** (how to support struggling and advanced learners)

Use clear, simple English appropriate for Zambian secondary school context. Reference local examples where possible.`;

    const userPrompt = `Create a complete lesson plan for:
- Subject: ${subject || 'Mathematics'}
- Grade: ${grade || 'Grade 10'}
- Topic: ${topic || 'General topic'}
- Duration: ${duration || '40 minutes'}

Make it practical, engaging, and fully aligned with the ECZ curriculum.`;
    const pick = (a: string[]) => a[Math.floor(Math.random() * a.length)];
    const variation = `\n\nFresh-version brief (make this plan clearly different from earlier plans on the same topic):
- Teaching approach: ${pick(["inquiry-based discovery", "worked examples then guided practice", "think-pair-share", "problem-based scenario", "demonstration and questioning", "station rotation", "storytelling with a local case", "game-based review"])}
- Starter style: ${pick(["a quick puzzle", "a real object or picture", "a short story", "a prediction question", "a quick quiz", "a local news or market example"])}
- Local context: ${pick(["a market in Lusaka", "farming in Southern Province", "the Copperbelt mines", "a village borehole", "Victoria Falls tourism", "a school canteen", "public transport", "a family business"])}
Use new examples and new questions; keep the required structure and curriculum alignment.`;

    const varies=lessonVariationEnabled(systemOverride,jsonOnly);
    const stream = await streamChatCompletion({model:"google/gemini-3-flash-preview",temperature:varies?0.9:0.3,messages:[{role:"system",content:systemOverride||systemPrompt},{role:"user",content:systemOverride?"Complete the task in the system instructions using only the provided facts and requested changes.":userPrompt+(varies?variation:"")}],...(jsonOnly?{response_format:{type:"json_object" as const}}:{})});
    let lessonPlan="";
    for await (const event of stream) {for (const choice of event.choices||[]) {lessonPlan+=choice.delta?.content||"";}}
    return new Response(JSON.stringify({ lessonPlan }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("ai-lesson-generator error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
