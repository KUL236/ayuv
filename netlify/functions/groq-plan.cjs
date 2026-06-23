// Netlify Function: POST /.netlify/functions/groq-plan
// Generates a structured workout + meal plan suggestion based on the user's
// weight goal (lose / gain / maintain). Returns strict JSON only.

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "openai/gpt-oss-120b";

const SYSTEM_PROMPT = `You are a certified fitness and nutrition planning assistant.
Given a user's stats and goal, respond with ONLY valid JSON (no markdown fences, no preamble, no explanation text)
matching exactly this shape:
{
  "summary": "one short paragraph (2-3 sentences) explaining the overall approach",
  "dailyCalorieTarget": <integer>,
  "macros": { "proteinG": <integer>, "carbsG": <integer>, "fatG": <integer> },
  "exercises": [
    { "name": "string", "type": "cardio|strength|flexibility", "durationMinutes": <integer>, "frequency": "e.g. 3x/week", "reason": "short reason tied to the goal" }
  ],
  "meals": [
    { "name": "string", "category": "Breakfast|Lunch|Dinner|Snack", "calories": <integer>, "proteinG": <integer>, "carbsG": <integer>, "fatG": <integer> }
  ]
}
Provide 4-6 exercises and 4 meals (one per category). Keep numbers realistic and internally consistent
(meals' calories should roughly sum close to dailyCalorieTarget). Always include a note in "summary" recommending
the user confirm with a doctor or dietitian before making major changes, especially for medical conditions.`;

exports.handler = async (event) => {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: corsHeaders, body: "" };
  }

  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers: corsHeaders, body: JSON.stringify({ error: "Method not allowed" }) };
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: "Server is missing GROQ_API_KEY. Set it in Netlify site environment variables." }),
    };
  }

  let body;
  try {
    body = JSON.parse(event.body || "{}");
  } catch {
    return { statusCode: 400, headers: corsHeaders, body: JSON.stringify({ error: "Invalid JSON body" }) };
  }

  const { goalType, currentWeightKg, goalWeightKg, heightCm, age, activityLevel } = body;

  if (!goalType || !["lose", "gain", "maintain"].includes(goalType)) {
    return {
      statusCode: 400,
      headers: corsHeaders,
      body: JSON.stringify({ error: "goalType must be one of: lose, gain, maintain" }),
    };
  }

  const userPrompt = `Goal: ${goalType} weight.
Current weight: ${currentWeightKg ?? "unknown"} kg.
Goal weight: ${goalWeightKg ?? "unknown"} kg.
Height: ${heightCm ?? "unknown"} cm.
Age: ${age ?? "unknown"}.
Activity level: ${activityLevel ?? "moderate"}.
Generate the JSON plan now.`;

  try {
    const response = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userPrompt },
        ],
        max_completion_tokens: 1200,
        temperature: 0.5,
        response_format: { type: "json_object" },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return {
        statusCode: response.status,
        headers: corsHeaders,
        body: JSON.stringify({ error: `Groq API error: ${errText.slice(0, 300)}` }),
      };
    }

    const data = await response.json();
    const raw = data?.choices?.[0]?.message?.content || "{}";

    let plan;
    try {
      plan = JSON.parse(raw);
    } catch {
      return {
        statusCode: 502,
        headers: corsHeaders,
        body: JSON.stringify({ error: "Model returned invalid JSON. Try again." }),
      };
    }

    return {
      statusCode: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({ plan }),
    };
  } catch (err) {
    return {
      statusCode: 502,
      headers: corsHeaders,
      body: JSON.stringify({ error: `Couldn't reach Groq: ${err.message}` }),
    };
  }
};
