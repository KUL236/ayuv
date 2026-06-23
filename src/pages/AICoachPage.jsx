import { useState, useRef, useEffect, useCallback } from "react";
import { Brain, RefreshCw, Send, Activity, Zap, Target, Award, AlertCircle } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { getAiMessages, addAiMessage } from "../lib/api/aiMessagesApi";
import { sendCoachMessage } from "../lib/api/aiApi";
import { getHeartRateLogs, getHeartRateStats } from "../lib/api/heartRateApi";
import { getWeightLogs } from "../lib/api/weightApi";

const WELCOME_MESSAGE = {
  role: "ai",
  content:
    "Hi! I'm your AYUV AI Coach, powered by Groq. Ask me about workouts, nutrition, weight goals, sleep, or anything else health-related — I'll factor in your logged data where I can.",
};

export default function AICoachPage() {
  const { user, profile } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [error, setError] = useState(null);
  const endRef = useRef(null);

  const suggestions = [
    "Analyze my recent heart rate trend",
    "Suggest a meal plan for my goal",
    "How should I structure my week?",
    "Tips to improve recovery",
  ];

  const loadHistory = useCallback(async () => {
    if (!user) return;
    setHistoryLoading(true);
    try {
      const history = await getAiMessages(user.id, 50);
      setMessages(history.length > 0 ? history.map((m) => ({ role: m.role, content: m.content })) : [WELCOME_MESSAGE]);
    } finally {
      setHistoryLoading(false);
    }
  }, [user]);

  useEffect(() => { queueMicrotask(() => loadHistory()); }, [loadHistory]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);

  const buildContext = async () => {
    try {
      const [hrLogs, weightLogs] = await Promise.all([
        getHeartRateLogs(user.id, 5),
        getWeightLogs(user.id, 3),
      ]);
      const hrStats = getHeartRateStats(hrLogs);
      const parts = [];
      if (profile?.goal_type) parts.push(`Goal: ${profile.goal_type} weight.`);
      if (profile?.current_weight_kg) parts.push(`Current weight: ${profile.current_weight_kg}kg.`);
      if (profile?.goal_weight_kg) parts.push(`Goal weight: ${profile.goal_weight_kg}kg.`);
      if (hrStats.avg) parts.push(`Recent avg heart rate: ${hrStats.avg} bpm (range ${hrStats.min}-${hrStats.max}).`);
      if (weightLogs[0]) parts.push(`Last weight log: ${weightLogs[0].weight_kg}kg.`);
      return parts.length > 0 ? `[User context: ${parts.join(" ")}]` : "";
    } catch {
      return "";
    }
  };

  const send = async (text) => {
    const msg = (text || input).trim();
    if (!msg || loading) return;

    setError(null);
    const userMsg = { role: "user", content: msg };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      await addAiMessage(user.id, userMsg);
      const context = await buildContext();
      const apiMessages = [
        ...messages.map((m) => ({ role: m.role === "ai" ? "assistant" : "user", content: m.content })),
        { role: "user", content: context ? `${context}\n\n${msg}` : msg },
      ];

      const reply = await sendCoachMessage(apiMessages);
      const aiMsg = { role: "ai", content: reply };
      setMessages((prev) => [...prev, aiMsg]);
      await addAiMessage(user.id, aiMsg);
    } catch (err) {
      setError(err.message || "Something went wrong reaching the AI Coach.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 h-full flex flex-col">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">AI Health Coach</h1>
        <p className="text-sm text-slate-400 mt-0.5">Powered by Groq — personalized to your logged data</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Goal", val: profile?.goal_type ? profile.goal_type[0].toUpperCase() + profile.goal_type.slice(1) : "Not set", icon: Target, color: "amber" },
          { label: "Current Weight", val: profile?.current_weight_kg ? `${profile.current_weight_kg}kg` : "--", icon: Activity, color: "brand" },
          { label: "Activity", val: profile?.activity_level ? profile.activity_level.replace("_", " ") : "--", icon: Zap, color: "accent" },
          { label: "Messages", val: messages.length, icon: Award, color: "purple" },
        ].map((c) => (
          <div key={c.label} className="bg-white rounded-xl p-3.5 border border-slate-100 flex items-center gap-3">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${c.color === "brand" ? "bg-sky-50" : c.color === "accent" ? "bg-emerald-50" : c.color === "amber" ? "bg-amber-50" : "bg-violet-50"}`}>
              <c.icon size={15} className={c.color === "brand" ? "text-sky-500" : c.color === "accent" ? "text-emerald-500" : c.color === "amber" ? "text-amber-500" : "text-violet-500"} />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900 truncate capitalize">{c.val}</p>
              <p className="text-xs text-slate-400">{c.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col" style={{ minHeight: 480 }}>
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-400 to-violet-500 flex items-center justify-center shrink-0">
              <Brain size={16} className="text-white" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">AYUV Coach</p>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <p className="text-xs text-slate-400">Online · Groq gpt-oss-120b</p>
              </div>
            </div>
          </div>
          <button onClick={loadHistory} className="p-2 rounded-lg hover:bg-slate-50 text-slate-400 hover:text-slate-600 transition-colors" aria-label="Refresh">
            <RefreshCw size={15} />
          </button>
        </div>

        <div className="flex-1 p-4 space-y-4 overflow-y-auto" style={{ maxHeight: 340 }}>
          {historyLoading ? (
            <p className="text-xs text-slate-400 text-center py-8">Loading conversation…</p>
          ) : (
            messages.map((m, i) => (
              <div key={i} className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
                {m.role === "ai" && (
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-sky-400 to-violet-500 flex items-center justify-center shrink-0 mt-0.5">
                    <Brain size={12} className="text-white" />
                  </div>
                )}
                <div className={`max-w-[80%] sm:max-w-sm px-3.5 py-2.5 rounded-2xl text-sm whitespace-pre-wrap ${m.role === "ai" ? "bg-slate-50 text-slate-700 rounded-tl-sm" : "bg-sky-500 text-white rounded-tr-sm"}`}>
                  {m.content}
                </div>
              </div>
            ))
          )}
          {loading && (
            <div className="flex gap-3">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-sky-400 to-violet-500 flex items-center justify-center shrink-0">
                <Brain size={12} className="text-white" />
              </div>
              <div className="bg-slate-50 rounded-2xl rounded-tl-sm px-4 py-3 flex gap-1">
                {[0, 1, 2].map((n) => (
                  <div key={n} className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: `${n * 150}ms` }} />
                ))}
              </div>
            </div>
          )}
          {error && (
            <div className="flex items-start gap-2 bg-rose-50 text-rose-600 text-xs rounded-xl p-3">
              <AlertCircle size={14} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <div className="px-4 pb-2 flex gap-2 flex-wrap">
          {suggestions.map((s) => (
            <button
              key={s}
              onClick={() => send(s)}
              disabled={loading}
              className="text-xs bg-slate-50 text-slate-500 border border-slate-200 px-3 py-1.5 rounded-full hover:border-sky-300 hover:text-sky-600 hover:bg-sky-50 transition-all disabled:opacity-50"
            >
              {s}
            </button>
          ))}
        </div>

        <div className="p-4 pt-2 border-t border-slate-100">
          <div className="flex gap-2 items-end">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
              placeholder="Ask about your health, workouts, nutrition..."
              rows={2}
              disabled={loading}
              className="flex-1 text-sm border border-slate-200 rounded-xl px-3.5 py-2.5 resize-none focus:outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 text-slate-700 placeholder-slate-300 transition-all disabled:opacity-60"
            />
            <button
              onClick={() => send()}
              disabled={loading || !input.trim()}
              className="w-10 h-10 bg-sky-500 hover:bg-sky-600 disabled:opacity-50 text-white rounded-xl flex items-center justify-center transition-colors shrink-0"
            >
              <Send size={15} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
