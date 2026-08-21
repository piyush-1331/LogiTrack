import { useEffect, useState } from "react";
import { Scale, Download, AlertCircle, CheckCircle, FileSpreadsheet } from "lucide-react";
import Card from "../components/Card";
import StatCard from "../components/StatCard";
import { getReconciliationLedger } from "../api/client";

export default function Reconciliation() {
  const [ledger, setLedger] = useState([]);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    getReconciliationLedger().then(setLedger);
  }, []);

  const handleExportCSV = () => {
    if (ledger.length === 0) return;
    
    // Build CSV content
    const headers = ["Manifest ID", "Route Segment", "ERP Manifest Cost (INR)", "Transporter Bill (INR)", "Variance (INR)", "Reconciliation Status", "Discrepancy Highlight"];
    const rows = ledger.map(item => {
      const variance = item.transporterBill - item.erpCost;
      return [
        item.id,
        `"${item.source} to ${item.destination}"`,
        item.erpCost,
        item.transporterBill,
        variance,
        item.reconStatus,
        `"${item.discrepancyReason || "No discrepancy"}"`
      ];
    });

    const csvContent = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    
    // Download trigger
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "logitwin_payment_reconciliation.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setToast("CSV ledger successfully exported!");
    setTimeout(() => setToast(null), 3000);
  };

  // Calculations
  const disputedCount = ledger.filter(item => item.reconStatus === "Disputed").length;
  const processedCount = ledger.filter(item => item.reconStatus === "Reconciled").length;
  const totalVariance = ledger.reduce((sum, item) => {
    if (item.reconStatus === "Disputed") {
      return sum + (item.transporterBill - item.erpCost);
    }
    return sum;
  }, 0);

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-accent-dim text-accent">
            <Scale size={20} />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold uppercase tracking-wide text-text">Invoice & Payment Reconciliation</h2>
            <p className="text-sm text-text-muted">Compare ERP manifest pricing against transporter bills. Resolve quantity and rate discrepancies.</p>
          </div>
        </div>

        <button
          onClick={handleExportCSV}
          className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-ink transition hover:brightness-110 cursor-pointer shadow-glow"
        >
          <Download size={14} />
          <span>Export Ledger (CSV)</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          icon={FileSpreadsheet}
          label="Reconciled Shipments"
          value={processedCount}
          accent="text-success"
        />
        <StatCard
          icon={AlertCircle}
          label="Disputed Transactions"
          value={disputedCount}
          accent="text-danger"
        />
        <StatCard
          icon={Scale}
          label="Accrued Dispute Variance"
          value={`₹${totalVariance.toLocaleString("en-IN")}`}
          accent="text-warning"
        />
      </div>

      {/* Ledger Table */}
      <Card title="Dispute Prevention & Auditing Ledger" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] table-fixed text-left text-sm">
            <colgroup>
              <col className="w-[12%]" />
              <col className="w-[20%]" />
              <col className="w-[14%]" />
              <col className="w-[14%]" />
              <col className="w-[12%]" />
              <col className="w-[12%]" />
              <col className="w-[16%]" />
            </colgroup>
            <thead>
              <tr className="border-b border-border font-mono text-[10.5px] uppercase tracking-wide text-text-faint">
                <th className="pb-3 font-medium">Manifest ID</th>
                <th className="pb-3 font-medium">Route Segment</th>
                <th className="pb-3 font-medium">ERP Rate</th>
                <th className="pb-3 font-medium">Transporter Rate</th>
                <th className="pb-3 font-medium">Variance</th>
                <th className="pb-3 font-medium">Audit Status</th>
                <th className="pb-3 font-medium">Discrepancy Reason</th>
              </tr>
            </thead>
            <tbody>
              {ledger.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-6 text-xs text-text-faint">No shipment records loaded</td>
                </tr>
              ) : (
                ledger.map((item) => {
                  const variance = item.transporterBill - item.erpCost;
                  return (
                    <tr key={item.id} className="route-divider text-text transition-colors hover:bg-surface-2/60">
                      <td className="py-3 font-mono text-xs text-text-muted">{item.id}</td>
                      <td className="py-3 pr-2 text-xs">{item.source} → {item.destination}</td>
                      <td className="py-3 font-mono text-xs">₹{item.erpCost.toLocaleString("en-IN")}</td>
                      <td className="py-3 font-mono text-xs">
                        {item.transporterBill > 0 ? `₹${item.transporterBill.toLocaleString("en-IN")}` : "—"}
                      </td>
                      <td className={`py-3 font-mono text-xs ${variance > 0 ? "text-danger font-semibold" : "text-success"}`}>
                        {variance > 0 ? `+₹${variance.toLocaleString("en-IN")}` : variance === 0 ? "₹0" : "—"}
                      </td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                          item.reconStatus === "Reconciled" 
                            ? "border-success/30 bg-success-dim text-success"
                            : item.reconStatus === "Disputed"
                              ? "border-danger/30 bg-danger-dim text-danger"
                              : "border-border bg-surface-2 text-text-faint"
                        }`}>
                          {item.reconStatus}
                        </span>
                      </td>
                      <td className="py-3 text-xs text-text-muted truncate" title={item.discrepancyReason || "No discrepancy"}>
                        {item.discrepancyReason || "No discrepancy"}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {toast && (
        <div className="animate-rise-in fixed bottom-5 right-5 z-[9999] flex items-center gap-2 rounded-md border border-success/30 bg-surface-2 px-4 py-3 text-sm text-success shadow-panel">
          <CheckCircle size={16} className="text-success" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
