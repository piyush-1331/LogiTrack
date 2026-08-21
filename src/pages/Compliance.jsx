import { useEffect, useState } from "react";
import { ShieldCheck, AlertTriangle, AlertCircle, Phone, FileSignature, CheckCircle2 } from "lucide-react";
import Card from "../components/Card";
import StatCard from "../components/StatCard";
import { getCompliances, renewCompliance, warnCompliance } from "../api/client";

export default function Compliance() {
  const [records, setRecords] = useState([]);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    loadCompliances();
  }, []);

  const loadCompliances = () => {
    getCompliances().then(setRecords);
  };

  const handleRenew = async (vehicleId) => {
    try {
      const res = await renewCompliance(vehicleId);
      setToast(`Documents successfully renewed for vehicle ${vehicleId}!`);
      loadCompliances();
      setTimeout(() => setToast(null), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleWarn = async (vehicleId) => {
    try {
      const res = await warnCompliance(vehicleId);
      setToast(res.message || `WhatsApp compliance warning dispatched for ${vehicleId}`);
      setTimeout(() => setToast(null), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  // Calculations
  const totalVehicles = records.length;
  const expiredCount = records.filter(r => r.status === "Expired").length;
  const soonCount = records.filter(r => r.status === "Expiring Soon").length;

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    const today = new Date();
    const diffTime = d.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    let color = "text-success";
    if (diffDays <= 0) color = "text-danger font-semibold";
    else if (diffDays <= 30) color = "text-warning font-semibold";

    return (
      <span className={`${color} font-mono text-xs`}>
        {dateStr} {diffDays <= 0 ? "(Expired)" : diffDays <= 30 ? `(${diffDays}d left)` : ""}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-success-dim text-success">
          <ShieldCheck size={20} />
        </div>
        <div>
          <h2 className="font-display text-lg font-bold uppercase tracking-wide text-text">RTO Document Expiry & Compliance</h2>
          <p className="text-sm text-text-muted">Proactively monitor Registration Certificates (RC), Pollution (PUC), Insurances, and Fitness clearances.</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          icon={CheckCircle2}
          label="Fleet Vehicles Audited"
          value={totalVehicles}
          accent="text-success"
        />
        <StatCard
          icon={AlertCircle}
          label="Expired Permits (Needs Action)"
          value={expiredCount}
          accent="text-danger"
        />
        <StatCard
          icon={AlertTriangle}
          label="Expiring Within 30 Days"
          value={soonCount}
          accent="text-warning"
        />
      </div>

      {/* Master compliance log */}
      <Card title="Fleet RTO Compliance Ledger" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] table-fixed text-left text-sm">
            <colgroup>
              <col className="w-[12%]" />
              <col className="w-[18%]" />
              <col className="w-[14%]" />
              <col className="w-[14%]" />
              <col className="w-[14%]" />
              <col className="w-[14%]" />
              <col className="w-[14%]" />
            </colgroup>
            <thead>
              <tr className="border-b border-border font-mono text-[10.5px] uppercase tracking-wide text-text-faint">
                <th className="pb-3 font-medium">Vehicle ID</th>
                <th className="pb-3 font-medium">Driver & Contact</th>
                <th className="pb-3 font-medium">RC Expiry</th>
                <th className="pb-3 font-medium">PUC Expiry</th>
                <th className="pb-3 font-medium">Commercial Ins.</th>
                <th className="pb-3 font-medium">RTO Fitness</th>
                <th className="pb-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.vehicleId} className="route-divider text-text transition-colors hover:bg-surface-2/60">
                  <td className="py-3 font-mono text-xs font-bold text-text-muted">{r.vehicleId}</td>
                  <td className="py-3 pr-2 text-xs">
                    <div className="font-semibold">{r.driverName}</div>
                    <div className="text-[10px] text-text-faint flex items-center gap-1 font-mono">
                      <Phone size={10} /> {r.driverContact}
                    </div>
                  </td>
                  <td className="py-3">{formatDate(r.rcExpiry)}</td>
                  <td className="py-3">{formatDate(r.pucExpiry)}</td>
                  <td className="py-3">{formatDate(r.insuranceExpiry)}</td>
                  <td className="py-3">{formatDate(r.fitnessExpiry)}</td>
                  <td className="py-3 text-right">
                    <div className="inline-flex gap-1.5">
                      <button
                        onClick={() => handleWarn(r.vehicleId)}
                        className="flex h-7 items-center gap-0.5 rounded border border-warning/30 bg-warning-dim/5 px-2 text-[10px] font-bold text-warning hover:brightness-110 cursor-pointer uppercase tracking-wider"
                        title="Send compliance alert via WhatsApp"
                      >
                        <span>Warn</span>
                      </button>
                      <button
                        onClick={() => handleRenew(r.vehicleId)}
                        className="flex h-7 items-center gap-0.5 rounded bg-success px-2.5 text-[10px] font-bold text-ink hover:brightness-110 cursor-pointer uppercase tracking-wider"
                        title="Initiate RTO Renewal"
                      >
                        <FileSignature size={10} />
                        <span>Renew</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Toast Alert */}
      {toast && (
        <div className="animate-rise-in fixed bottom-5 right-5 z-[9999] flex items-center gap-2 rounded-md border border-success/30 bg-surface-2 px-4 py-3 text-sm text-success shadow-panel">
          <CheckCircle2 size={16} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
