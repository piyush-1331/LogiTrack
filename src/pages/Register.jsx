import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { registerUser, getApprovedLogistics } from "../api/client";
import { Route, Lock, Mail, User as UserIcon, AlertTriangle, CheckCircle, ArrowRight, Phone } from "lucide-react";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user"); // default is user
  const [logistics, setLogistics] = useState([]);
  const [selectedLogistic, setSelectedLogistic] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getApprovedLogistics().then(setLogistics);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password || !role) {
      setError("Please fill in all fields.");
      return;
    }

    if (role === "user" && !selectedLogistic) {
      setError("Please select a Logistic Partner.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      await registerUser(name, email, password, role, selectedLogistic, phone);
      setSuccess(true);
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg px-4 py-12 font-body text-text">
        <div className="absolute top-1/4 left-1/4 h-72 w-72 rounded-full bg-success/5 blur-[120px] pointer-events-none" />
        <div className="w-full max-w-md animate-rise-in text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success-dim text-success mb-6">
            <CheckCircle size={32} />
          </div>
          <h1 className="font-display text-2xl font-bold uppercase tracking-wide text-text mb-4">
            Registration Submitted
          </h1>
          <div className="rounded-xl border border-border bg-surface shadow-panel p-6 mb-6 text-sm text-text-muted leading-relaxed">
            {role === "user" ? (
              <p>
                Your user registration request was sent successfully. Your account starts in <strong>Pending</strong> status.
                <br /><br />
                Please contact a <strong className="text-accent">Logistic Provider</strong> to accept/approve your request from their control dashboard before logging in.
              </p>
            ) : (
              <p>
                Your logistic provider registration request was sent successfully. Your account starts in <strong>Pending</strong> status.
                <br /><br />
                Please contact a <strong className="text-accent">System Admin</strong> to accept/approve your request from their control dashboard before logging in.
              </p>
            )}
          </div>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 font-display text-sm font-bold uppercase tracking-wider text-ink transition-all hover:bg-accent/90 shadow-glow"
          >
            <span>Proceed to Login</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4 py-12 font-body text-text">
      {/* Background decoration */}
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
            Request Secure Access Credentials
          </p>
        </div>

        {/* Card */}
        <div className="rounded-xl border border-border bg-surface shadow-panel p-8 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-accent via-warning to-transparent" />
          
          <h2 className="mb-6 font-display text-xl font-bold uppercase tracking-wide text-text">
            Operator Registration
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
                Full Name / Organization Name
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-text-faint">
                  <UserIcon size={16} />
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. John Doe / QuickExpress Ltd"
                  className="w-full rounded-lg border border-border bg-surface-2 py-2.5 pl-10 pr-4 text-sm text-text placeholder-text-faint transition-all focus:border-accent focus:bg-surface-3 focus:outline-none"
                  disabled={loading}
                />
              </div>
            </div>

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
                  placeholder="name@company.com"
                  className="w-full rounded-lg border border-border bg-surface-2 py-2.5 pl-10 pr-4 text-sm text-text placeholder-text-faint transition-all focus:border-accent focus:bg-surface-3 focus:outline-none"
                  disabled={loading}
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted mb-2">
                Contact Phone Number
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-text-faint">
                  <Phone size={16} />
                </span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-lg border border-border bg-surface-2 py-2.5 pl-10 pr-4 text-sm text-text placeholder-text-faint transition-all focus:border-accent focus:bg-surface-3 focus:outline-none"
                  disabled={loading}
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted mb-2">
                Secure Password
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

            <div>
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted mb-2">
                Select Operating Role
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole("user")}
                  disabled={loading}
                  className={`flex flex-col items-center justify-center rounded-lg border p-3 text-center transition-all cursor-pointer ${
                    role === "user"
                      ? "border-accent bg-surface-3 text-text font-bold"
                      : "border-border bg-surface-2 text-text-muted hover:bg-surface-3/50"
                  }`}
                >
                  <span className="text-xs uppercase tracking-wider">Regular User</span>
                  <span className="text-[10px] text-text-faint font-normal mt-1">Book shipments & track fleet</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole("logistic")}
                  disabled={loading}
                  className={`flex flex-col items-center justify-center rounded-lg border p-3 text-center transition-all cursor-pointer ${
                    role === "logistic"
                      ? "border-accent bg-surface-3 text-text font-bold"
                      : "border-border bg-surface-2 text-text-muted hover:bg-surface-3/50"
                  }`}
                >
                  <span className="text-xs uppercase tracking-wider">Logistic Partner</span>
                  <span className="text-[10px] text-text-faint font-normal mt-1">Manage vehicles & accept users</span>
                </button>
              </div>
            </div>

            {role === "user" && (
              <div className="animate-fade-in">
                <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted mb-2">
                  Select Associated Logistic Partner
                </label>
                <select
                  value={selectedLogistic}
                  onChange={(e) => setSelectedLogistic(e.target.value)}
                  disabled={loading}
                  className="w-full rounded-lg border border-border bg-surface-2 px-3 py-2.5 text-sm text-text focus:border-accent focus:bg-surface-3 focus:outline-none cursor-pointer"
                >
                  <option value="">-- Choose Approved Logistic Partner --</option>
                  {logistics.map((l) => (
                    <option key={l._id} value={l._id}>
                      {l.name} ({l.email})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-accent py-3 font-display text-sm font-bold uppercase tracking-wider text-ink transition-all hover:bg-accent/90 disabled:opacity-50 cursor-pointer shadow-glow"
            >
              {loading ? (
                <span>Submitting request...</span>
              ) : (
                <>
                  <span>Submit Access Request</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          {/* Footer links */}
          <div className="mt-8 border-t border-border pt-6 text-center text-xs">
            <span className="text-text-faint">Already registered? </span>
            <Link
              to="/login"
              className="font-semibold text-accent transition-colors hover:text-accent/80 hover:underline"
            >
              Login Operator
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
