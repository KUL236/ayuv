import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Activity, Mail, Lock, User, AlertCircle, Loader2, CheckCircle2 } from "lucide-react";
import { useAuth } from "../hooks/useAuth";

export default function SignupPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    const { data, error: signUpError } = await signUp({ email, password, fullName });
    setLoading(false);

    if (signUpError) {
      setError(signUpError.message || "Couldn't create your account. Please try again.");
      return;
    }

    // If email confirmation is required, there will be no active session yet.
    if (data?.user && !data.session) {
      setNeedsConfirmation(true);
      return;
    }

    navigate("/", { replace: true });
  };

  if (needsConfirmation) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans">
        <div className="w-full max-w-sm text-center">
          <div className="bg-white rounded-3xl p-7 border border-slate-100 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 size={22} className="text-emerald-500" />
            </div>
            <h2 className="text-lg font-semibold text-slate-900 mb-2">Check your email</h2>
            <p className="text-sm text-slate-400 mb-6">
              We sent a confirmation link to <span className="font-medium text-slate-600">{email}</span>. Confirm
              your email, then sign in.
            </p>
            <Link
              to="/login"
              className="inline-block w-full bg-sky-500 hover:bg-sky-600 text-white text-sm font-semibold py-3 rounded-xl transition-colors"
            >
              Go to Sign In
            </Link>
          </div>
        </div>
      </div>
    );
  }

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
          <h2 className="text-lg font-semibold text-slate-900 mb-1">Create your account</h2>
          <p className="text-sm text-slate-400 mb-6">Start tracking your real health data</p>

          {error && (
            <div className="flex items-start gap-2 bg-rose-50 text-rose-600 text-xs rounded-xl p-3 mb-4">
              <AlertCircle size={14} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1.5 block">Full name</label>
              <div className="relative">
                <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-300" />
                <input
                  type="text"
                  required
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Priya Sharma"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50 border border-slate-100 rounded-xl text-slate-700 placeholder-slate-300 focus:outline-none focus:border-sky-200 focus:ring-2 focus:ring-sky-50 transition-all"
                />
              </div>
            </div>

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
                  minLength={6}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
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
              {loading ? "Creating account…" : "Create Account"}
            </button>
          </form>

          <p className="text-xs text-center text-slate-400 mt-6">
            Already have an account?{" "}
            <Link to="/login" className="text-sky-500 font-medium hover:text-sky-600">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
