// Netlify Function: POST /.netlify/functions/groq-chat
// Proxies chat requests to Groq so the API key never reaches the browser.
// Expects JSON body: { messages: [{ role: "user"|"assistant"|"system", content: string }] }

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "openai/gpt-oss-120b";

const SYSTEM_PROMPT = `You are AYUV Coach, a friendly, knowledgeable AI health and fitness coach inside the AYUV health app.
You help users with workouts, nutrition, weight management (gain/loss/maintenance), sleep, and general wellness.
Keep responses concise (2-4 short paragraphs max), practical, and encouraging. Use the user's provided context
(weight, goal, recent activity) when given. Always include a brief safety note when giving any medical-adjacent
advice, and recommend consulting a doctor or registered dietitian for personalized medical/clinical decisions.
Never claim to replace professional medical advice.`;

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

  const userMessages = Array.isArray(body.messages) ? body.messages : [];
  if (userMessages.length === 0) {
    return { statusCode: 400, headers: corsHeaders, body: JSON.stringify({ error: "messages array is required" }) };
  }

  // Cap history length to keep requests small and cheap.
  const trimmedMessages = userMessages.slice(-20);

  try {
    const response = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...trimmedMessages],
        max_completion_tokens: 600,
        temperature: 0.7,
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
    const reply = data?.choices?.[0]?.message?.content || "";

    return {
      statusCode: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({ reply }),
    };
  } catch (err) {
    return {
      statusCode: 502,
      headers: corsHeaders,
      body: JSON.stringify({ error: `Couldn't reach Groq: ${err.message}` }),
    };
  }
};
