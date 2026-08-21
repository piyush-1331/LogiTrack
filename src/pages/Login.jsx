import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../api/client";
import { Route, Lock, Mail, AlertTriangle, ArrowRight } from "lucide-react";

export default function Login({ onLoginSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const data = await loginUser(email, password);
      if (data.success && data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
        onLoginSuccess(data.user);
        navigate("/");
      }
    } catch (err) {
      setError(err.message || "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4 py-12 font-body text-text">
      {/* Background decoration elements */}
      <div className="absolute top-1/4 left-1/4 h-72 w-72 rounded-full bg-accent/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 h-72 w-72 rounded-full bg-warning/5 blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md animate-rise-in">
        {/* Brand Header */}
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-ink shadow-glow mb-4">
            <Route size={24} strokeWidth={2.5} />
          </div>
          <h1 className="font-display text-3xl font-black uppercase tracking-wider text-text">
            LOGITRACK
          </h1>
          <p className="mt-2 text-sm text-text-muted">
            Secure Terminal Control Portal
          </p>
        </div>

        {/* Card */}
        <div className="rounded-xl border border-border bg-surface shadow-panel p-8 accent-border relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-accent via-warning to-transparent" />
          
          <h2 className="mb-6 font-display text-xl font-bold uppercase tracking-wide text-text">
            Operator Login
          </h2>

          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-danger/20 bg-danger-dim/10 p-4 text-xs text-danger">
              <AlertTriangle size={16} className="shrink-0 text-danger" />
              <div className="font-medium leading-relaxed">{error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted mb-2">
                Secure Email Address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-text-faint">
                  <Mail size={16} />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@logitwin.com"
                  className="w-full rounded-lg border border-border bg-surface-2 py-2.5 pl-10 pr-4 text-sm text-text placeholder-text-faint transition-all focus:border-accent focus:bg-surface-3 focus:outline-none"
                  disabled={loading}
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted mb-2">
                System Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-text-faint">
                  <Lock size={16} />
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full rounded-lg border border-border bg-surface-2 py-2.5 pl-10 pr-4 text-sm text-text placeholder-text-faint transition-all focus:border-accent focus:bg-surface-3 focus:outline-none"
                  disabled={loading}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-accent py-3 font-display text-sm font-bold uppercase tracking-wider text-ink transition-all hover:bg-accent/90 disabled:opacity-50 cursor-pointer shadow-glow"
            >
              {loading ? (
                <span>Authenticating...</span>
              ) : (
                <>
                  <span>Initialize Terminal</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          {/* Footer links */}
          <div className="mt-8 border-t border-border pt-6 text-center text-xs">
            <span className="text-text-faint">New operator request? </span>
            <Link
              to="/register"
              className="font-semibold text-accent transition-colors hover:text-accent/80 hover:underline"
            >
              Register Account
            </Link>
          </div>
        </div>

        {/* System Credentials Cheat Sheet */}
        <div className="mt-6 rounded-lg border border-border bg-surface-2/40 p-4 text-center">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted mb-2">
            Default Demo Accounts
          </p>
          <div className="grid grid-cols-3 gap-2 text-[10px] font-mono text-text-faint">
            <div>
              <div className="font-bold text-accent">ADMIN</div>
              <div>admin@logitwin.com</div>
              <div>admin123</div>
            </div>
            <div>
              <div className="font-bold text-accent">LOGISTIC</div>
              <div>logistic@logitwin.com</div>
              <div>logistic123</div>
            </div>
            <div>
              <div className="font-bold text-accent">USER</div>
              <div>user@logitwin.com</div>
              <div>user123</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
