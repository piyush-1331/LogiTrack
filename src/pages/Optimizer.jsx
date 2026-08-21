import { useState } from "react";
import { Sparkles, ArrowRight, Truck } from "lucide-react";
import Card from "../components/Card";
import { runOptimizerApi } from "../api/client";

export default function Optimizer() {
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);

  const runOptimization = async () => {
    setRunning(true);
    setResult(null);
    const data = await runOptimizerApi();
    setResult(data);
    setRunning(false);
  };


  return (
    <div className="space-y-6">
      <Card>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-accent-dim text-accent">
            <Sparkles size={20} />
          </div>
          <div>
            <h2 className="font-display text-base font-bold uppercase tracking-wide">AI Route & Load Optimization</h2>
            <p className="text-sm text-text-muted">Runs consolidation, best-vehicle matching, and route scoring across active shipments.</p>
          </div>
        </div>

        {running ? (
          <div className="mt-5 flex items-center gap-3 rounded-lg border border-border bg-surface-2 px-5 py-3.5">
            <Truck size={18} className="animate-convoy shrink-0 text-accent" />
            <div className="convoy-road h-[3px] w-full max-w-xs text-border" />
            <span className="shrink-0 font-mono text-xs uppercase tracking-wide text-text-faint">Optimizing…</span>
          </div>
        ) : (
          <button
            onClick={runOptimization}
            className="mt-5 flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-bold text-ink transition hover:brightness-110"
          >
            <Sparkles size={16} />
            Optimize Logistics
          </button>
        )}
      </Card>

      {result && (
        <div className="animate-rise-in space-y-6">
          <Card className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <ComparePanel title="Before" cost={result.cost.before} eta={result.eta.before} tone="text-text-muted" />
            <ComparePanel title="After optimization" cost={result.cost.after} eta={result.eta.after} tone="text-success" highlight />
          </Card>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <ResultCard label="Best Vehicle" value={result.vehicle} />
            <ResultCard label="Best Route" value={result.route} />
            <ResultCard label="Consolidation Suggestion" value={result.consolidation} />
          </div>
        </div>
      )}
    </div>
  );
}

function ComparePanel({ title, cost, eta, tone, highlight }) {
  return (
    <div className={`rounded-md border p-5 ${highlight ? "border-success/30 bg-success-dim" : "border-border bg-surface-2"}`}>
      <p className={`font-mono text-[11px] font-semibold uppercase tracking-wide ${tone}`}>{title}</p>
      <p className="mt-2 font-display text-3xl font-bold text-text">₹{cost.toLocaleString("en-IN")}</p>
      <p className="mt-1 text-sm text-text-muted">ETA: {eta}</p>
    </div>
  );
}

function ResultCard({ label, value }) {
  return (
    <Card>
      <p className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-text-faint">
        {label} <ArrowRight size={12} />
      </p>
      <p className="mt-2 text-sm font-medium text-text">{value}</p>
    </Card>
  );
}
