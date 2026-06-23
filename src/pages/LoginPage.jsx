import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Activity, Mail, Lock, AlertCircle, Loader2 } from "lucide-react";
import { useAuth } from "../hooks/useAuth";

export default function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const redirectTo = location.state?.from?.pathname || "/";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error: signInError } = await signIn({ email, password });
    setLoading(false);
    if (signInError) {
      setError(signInError.message || "Couldn't sign in. Check your email and password.");
      return;
    }
    navigate(redirectTo, { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-500 to-violet-500 flex items-center justify-center mb-3">
            <Activity size={22} className="text-white" />
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">AYUV</h1>
          <p className="text-xs text-slate-400 font-medium">Health Platform</p>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-100 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900 mb-1">Welcome back</h2>
          <p className="text-sm text-slate-400 mb-6">Sign in to continue to your dashboard</p>

          {error && (
            <div className="flex items-start gap-2 bg-rose-50 text-rose-600 text-xs rounded-xl p-3 mb-4">
              <AlertCircle size={14} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1.5 block">Email</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-300" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50 border border-slate-100 rounded-xl text-slate-700 placeholder-slate-300 focus:outline-none focus:border-sky-200 focus:ring-2 focus:ring-sky-50 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-600 mb-1.5 block">Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-300" />
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50 border border-slate-100 rounded-xl text-slate-700 placeholder-slate-300 focus:outline-none focus:border-sky-200 focus:ring-2 focus:ring-sky-50 transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-600 disabled:opacity-60 text-white text-sm font-semibold py-3 rounded-xl transition-colors"
            >
              {loading && <Loader2 size={15} className="animate-spin" />}
              {loading ? "Signing in…" : "Sign In"}
            </button>
          </form>

          <p className="text-xs text-center text-slate-400 mt-6">
            Don't have an account?{" "}
            <Link to="/signup" className="text-sky-500 font-medium hover:text-sky-600">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
