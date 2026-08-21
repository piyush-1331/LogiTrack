import { useEffect, useState } from "react";
import { ShieldAlert, Send, FileText, CheckCircle2, MessageSquare, AlertTriangle, RefreshCw } from "lucide-react";
import Card from "../components/Card";
import { getAlerts, sendGateAlert, renewCompliance, updatePodStatus } from "../api/client";

export default function ActionCenter() {
  const [alerts, setAlerts] = useState([]);
  const [exceptions, setExceptions] = useState([]);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    getAlerts().then(setAlerts);
    
    // Seed action center exceptions
    setExceptions([
      { id: "exc-1", type: "Demurrage risk", target: "Bhiwandi Hub", desc: "T-102 delay triggers demurrage penalty in 1.5h.", status: "Active", urgency: "Critical", actionText: "Warn Gatekeeper", actionType: "demurrage", payload: "Bhiwandi Hub" },
      { id: "exc-2", type: "Compliance failure", target: "T-103", desc: "RC document is currently EXPIRED.", status: "Active", urgency: "High", actionText: "Renew RC", actionType: "compliance", payload: "T-103" },
      { id: "exc-3", type: "POD Discrepancy", target: "SH-4472", desc: "AI OCR flagged weight difference on receiver stamp.", status: "Active", urgency: "Medium", actionText: "Request Driver Re-upload", actionType: "pod", payload: "SH-4472" },
      { id: "exc-4", type: "Payment Dispute", target: "SH-4472", desc: "Transporter invoice exceeds ERP pricing by ₹800.", status: "Active", urgency: "Medium", actionText: "Route to Reconciliation", actionType: "finance", payload: "/reconciliation" }
    ]);
  }, []);

  const handleResolve = async (id, type, payload) => {
    try {
      if (type === "demurrage") {
        const res = await sendGateAlert(payload);
        setToast(res.message);
      } else if (type === "compliance") {
        const res = await renewCompliance(payload);
        setToast(`Compliance RC renewed for ${payload}!`);
      } else if (type === "pod") {
        const res = await updatePodStatus(payload, "Pending", false);
        setToast(`WhatsApp request sent to driver for ${payload} re-upload.`);
      } else if (type === "finance") {
        setToast(`Redirecting to financial ledger...`);
        window.location.href = payload;
        return;
      }
      
      // Mark exception as resolved
      setExceptions(prev => prev.map(ex => ex.id === id ? { ...ex, status: "Resolved" } : ex));
      setTimeout(() => setToast(null), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-danger-dim text-danger">
          <ShieldAlert size={20} />
        </div>
        <div>
          <h2 className="font-display text-lg font-bold uppercase tracking-wide text-text">Operations Action Center</h2>
          <p className="text-sm text-text-muted">Central dispatch dashboard triage center for high-priority exceptions across the supply chain.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Exceptions Grid */}
        <Card title="Immediate Exception Triage" className="lg:col-span-2 space-y-4">
          {exceptions.filter(ex => ex.status === "Active").length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <CheckCircle2 size={40} className="text-success mb-2" />
              <p className="font-mono text-xs text-text-faint uppercase">All exceptions cleared. Core operations online.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {exceptions.map(ex => (
                <div 
                  key={ex.id} 
                  className={`flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-lg border bg-surface-2 transition-all ${
                    ex.status === "Resolved" 
                      ? "border-border/30 opacity-50" 
                      : ex.urgency === "Critical" 
                        ? "border-danger/40 shadow-glow bg-danger-dim/5"
                        : ex.urgency === "High" 
                          ? "border-warning/40 bg-warning-dim/5"
                          : "border-border"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase ${
                        ex.urgency === "Critical" 
                          ? "bg-danger text-ink" 
                          : ex.urgency === "High" 
                            ? "bg-warning text-ink" 
                            : "bg-accent text-ink"
                      }`}>
                        {ex.urgency}
                      </span>
                      <h4 className="text-xs font-mono font-bold text-text-muted">{ex.type} · {ex.target}</h4>
                    </div>
                    <p className="text-sm text-text font-medium">{ex.desc}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {ex.status === "Resolved" ? (
                      <span className="flex items-center gap-1 text-xs text-success font-semibold px-2 py-1 rounded bg-success-dim/10 border border-success/20">
                        <CheckCircle2 size={12} /> Resolved
                      </span>
                    ) : (
                      <button
                        onClick={() => handleResolve(ex.id, ex.actionType, ex.payload)}
                        className="flex h-8 items-center gap-1 rounded bg-accent px-3 text-xs font-bold text-ink hover:brightness-110 cursor-pointer shadow-glow uppercase tracking-wider"
                      >
                        <Send size={11} />
                        <span>{ex.actionText}</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* AI Copilot Suggestion Card */}
        <Card title="Copilot Live Recommendation" accent={true}>
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-lg border border-accent/20 bg-accent-dim/5 p-4 text-xs">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-ink font-bold">
                AI
              </div>
              <div className="space-y-2">
                <p className="text-text leading-relaxed">
                  "OCR weight discrepancy on **SH-4472** is within 2%. Recipient receiver stamp was verified but driver neglected to sign. Dispatched warning. I recommend manually waiving document verification to avoid demurrage penalties."
                </p>
                <div className="flex gap-2">
                  <button 
                    onClick={() => {
                      setToast("Waived POD discrepancies successfully.");
                      setExceptions(prev => prev.map(ex => ex.target === "SH-4472" ? { ...ex, status: "Resolved" } : ex));
                      setTimeout(() => setToast(null), 3000);
                    }}
                    className="px-2.5 py-1 bg-success text-ink rounded text-[10px] font-bold uppercase transition hover:brightness-110 cursor-pointer"
                  >
                    Waive Discrepancies
                  </button>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-border bg-surface-2 p-3.5 text-xs space-y-2">
              <div className="font-bold text-text flex items-center gap-1.5">
                <MessageSquare size={13} className="text-accent" />
                <span>Driver WhatsApp Dispatch Log</span>
              </div>
              <div className="font-mono text-[10px] text-text-faint space-y-1">
                <div>[13:12] T-102 Demurrage Alert Sent</div>
                <div>[12:45] T-103 RC Expiry Alert Sent</div>
                <div>[11:02] SH-4472 Document Request Dispatched</div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {toast && (
        <div className="animate-rise-in fixed bottom-5 right-5 z-[9999] flex items-center gap-2 rounded-md border border-success/30 bg-surface-2 px-4 py-3 text-sm text-success shadow-panel">
          <CheckCircle2 size={16} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
