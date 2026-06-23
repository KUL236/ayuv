// Calls the Netlify Functions that proxy Groq — the actual Groq API key
// never reaches this file or the browser bundle; it's read server-side
// from process.env.GROQ_API_KEY inside netlify/functions/*.js.

const FUNCTIONS_BASE = "/.netlify/functions";

/**
 * Send a chat message (with history) to the AI Coach and get a reply.
 * @param {Array<{role: "user"|"assistant", content: string}>} messages
 * @returns {Promise<string>} the AI's reply text
 */
export async function sendCoachMessage(messages) {
  const res = await fetch(`${FUNCTIONS_BASE}/groq-chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `AI request failed (${res.status})`);
  }

  const data = await res.json();
  return data.reply;
}

/**
 * Generate a structured workout + meal plan from the user's weight goal.
 * @param {{goalType: "lose"|"gain"|"maintain", currentWeightKg?: number, goalWeightKg?: number, heightCm?: number, age?: number, activityLevel?: string}} params
 * @returns {Promise<Object>} plan object: { summary, dailyCalorieTarget, macros, exercises, meals }
 */
export async function generateHealthPlan(params) {
  const res = await fetch(`${FUNCTIONS_BASE}/groq-plan`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Plan generation failed (${res.status})`);
  }

  const data = await res.json();
  return data.plan;
}
