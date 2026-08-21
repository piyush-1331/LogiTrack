import { useEffect, useState } from "react";
import { Clock, ShieldAlert, AlertTriangle, Send, Receipt, IndianRupee } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from "recharts";
import Card from "../components/Card";
import StatCard from "../components/StatCard";
import { getDetentions, sendGateAlert, generateDebitNote } from "../api/client";

const tooltipStyle = {
  background: "#1e2224",
  border: "1px solid #2c3134",
  borderRadius: 8,
  fontSize: 12,
  color: "#e6edf3",
};

export default function Detention() {
  const [detentions, setDetentions] = useState([]);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    getDetentions().then(setDetentions);
  }, []);

  const handleGateAlert = async (warehouse) => {
    try {
      const res = await sendGateAlert(warehouse);
      setToast(res.message || `Gate alert sent to ${warehouse}`);
      setTimeout(() => setToast(null), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDebitNote = async (warehouse, amount) => {
    try {
      const res = await generateDebitNote(warehouse, amount);
      setToast(res.message || `Debit note generated for ${warehouse}`);
      setTimeout(() => setToast(null), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  // Calculations
  const totalCost = detentions.reduce((sum, item) => sum + item.accruedCost, 0);
  const avgDockTime = detentions.length 
    ? (detentions.reduce((sum, item) => sum + item.avgDockTime, 0) / detentions.length).toFixed(1)
    : "0";
  const criticalCount = detentions.filter(item => item.status === "critical").length;

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-warning-dim text-warning">
          <Clock size={20} />
        </div>
        <div>
          <h2 className="font-display text-lg font-bold uppercase tracking-wide text-text">Detention & Demurrage Monitor</h2>
          <p className="text-sm text-text-muted">Track dock turnaround delays, accrued penalties, and dispatch warehouse gate warnings.</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          icon={IndianRupee}
          label="Accrued Detention (Month)"
          value={`₹${(totalCost / 1000).toFixed(0)}k`}
          accent="text-danger"
        />
        <StatCard
          icon={Clock}
          label="Avg Dock Turnaround"
          value={`${avgDockTime} hrs`}
          accent="text-accent"
        />
        <StatCard
          icon={ShieldAlert}
          label="Critical Bottlenecks"
          value={criticalCount}
          accent="text-warning"
        />
      </div>

      {/* Bar Chart & Hotspots */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card title="Warehouse Delay Hotspots (Avg Dock Hours)" className="lg:col-span-2">
          {detentions.length === 0 ? (
            <p className="text-xs text-text-faint text-center py-10 font-mono">No detention data loaded</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={detentions} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2c3134" vertical={false} />
                <XAxis dataKey="warehouse" stroke="#768390" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#768390" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "#252a2c", opacity: 0.4 }} />
                <Bar dataKey="avgDockTime" name="Avg Turnaround (Hrs)" radius={[4, 4, 0, 0]}>
                  {detentions.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.status === "critical" ? "#ff7a1a" : "#c6f135"} 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card title="Demurrage Action Log">
          <div className="space-y-4">
            <div className="rounded-lg border border-border bg-surface-2 p-3 text-xs space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-danger">
                <AlertTriangle size={14} />
                <span>SLA Breach Warning</span>
              </div>
              <p className="text-text-muted">Bhiwandi Hub is currently running at 85% capacity with average loading delays exceeding 5 hours.</p>
            </div>
            <div className="rounded-lg border border-border bg-surface-2 p-3 text-xs space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-accent">
                <Clock size={14} />
                <span>Loading Standby</span>
              </div>
              <p className="text-text-muted">Sanand Factory loading queues have expanded due to shift transition delays. Est. cost impact: +₹8,200.</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Warehouse Detail & Intervention Table */}
      <Card title="Demurrage Hotspot Management" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] table-fixed text-left text-sm">
            <colgroup>
              <col className="w-[25%]" />
              <col className="w-[15%]" />
              <col className="w-[18%]" />
              <col className="w-[15%]" />
              <col className="w-[27%]" />
            </colgroup>
            <thead>
              <tr className="border-b border-border font-mono text-[10.5px] uppercase tracking-wide text-text-faint">
                <th className="pb-3 font-medium">Warehouse / Facility</th>
                <th className="pb-3 font-medium">Avg Dock Time</th>
                <th className="pb-3 font-medium">Accrued Cost</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 font-medium text-right">Interventions</th>
              </tr>
            </thead>
            <tbody>
              {detentions.map((d) => (
                <tr key={d.warehouse} className="route-divider text-text transition-colors hover:bg-surface-2/60">
                  <td className="truncate py-3 pr-3 font-semibold">{d.warehouse}</td>
                  <td className="py-3 pr-3 font-mono text-xs">{d.avgDockTime} hrs</td>
                  <td className="py-3 pr-3 font-mono text-xs text-danger font-semibold">₹{d.accruedCost.toLocaleString("en-IN")}</td>
                  <td className="py-3 pr-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase border ${
                      d.status === "critical" 
                        ? "border-danger/30 bg-danger-dim text-danger" 
                        : "border-success/30 bg-success-dim text-success"
                    }`}>
                      {d.status}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        onClick={() => handleGateAlert(d.warehouse)}
                        className="flex h-7 items-center gap-1 rounded border border-accent/30 bg-accent-dim px-2 text-[11px] font-semibold text-accent transition hover:brightness-110 cursor-pointer"
                        title="Send gate alert to warehouse team"
                      >
                        <Send size={11} />
                        <span>Gate Alert</span>
                      </button>
                      <button
                        onClick={() => handleDebitNote(d.warehouse, d.accruedCost)}
                        className="flex h-7 items-center gap-1 rounded bg-danger px-2.5 text-[11px] font-semibold text-ink transition hover:brightness-110 cursor-pointer"
                        title="Generate detention debit note"
                      >
                        <Receipt size={11} />
                        <span>Debit Note</span>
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
          <Clock size={16} className="text-success" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
