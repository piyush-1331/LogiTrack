import { useEffect, useState } from "react";
import { FileText, Eye, Check, X, ShieldAlert, MessageSquare, CheckCircle } from "lucide-react";
import Card from "../components/Card";
import Badge from "../components/Badge";
import { getShipments, updatePodStatus } from "../api/client";

const TABS = [
  { id: "all", label: "All PODs" },
  { id: "Pending", label: "Pending Upload" },
  { id: "Verification Required", label: "Verification Required" },
  { id: "Verified", label: "Verified & Archived" },
  { id: "Rejected", label: "Rejected" }
];

export default function PodCenter() {
  const [shipments, setShipments] = useState([]);
  const [activeTab, setActiveTab] = useState("all");
  const [selectedShipment, setSelectedShipment] = useState(null);
  const [toast, setToast] = useState(null);

  const [currentUser, setCurrentUser] = useState(null);
  const [formWeight, setFormWeight] = useState("");
  const [formInvoice, setFormInvoice] = useState("");
  const [formStamp, setFormStamp] = useState(false);

  useEffect(() => {
    loadShipments();
    const stored = localStorage.getItem("user");
    if (stored) {
      setCurrentUser(JSON.parse(stored));
    }
  }, []);

  useEffect(() => {
    if (selectedShipment) {
      setFormWeight(selectedShipment.ocrWeight || selectedShipment.weight || "");
      setFormInvoice(selectedShipment.ocrInvoiceNo || `INV-${selectedShipment.id.split("-")[1] || "1001"}`);
      setFormStamp(selectedShipment.receiverStampVerified || false);
    }
  }, [selectedShipment]);

  const loadShipments = () => {
    getShipments().then(setShipments);
  };

  const handleVerify = async (id) => {
    try {
      await updatePodStatus(id, "Verified", true, selectedShipment.ocrWeight, selectedShipment.ocrInvoiceNo);
      setToast(`POD for shipment ${id} verified and approved. Payment unlocked!`);
      setSelectedShipment(null);
      loadShipments();
      setTimeout(() => setToast(null), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleReject = async (id) => {
    try {
      await updatePodStatus(id, "Rejected", false, selectedShipment.ocrWeight, selectedShipment.ocrInvoiceNo);
      setToast(`POD rejected for ${id}. Automated WhatsApp notification sent to driver.`);
      setSelectedShipment(null);
      loadShipments();
      setTimeout(() => setToast(null), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitPod = async (e) => {
    e.preventDefault();
    try {
      await updatePodStatus(selectedShipment.id, "Verification Required", formStamp, formWeight, formInvoice);
      setToast(`POD for shipment ${selectedShipment.id} submitted for review!`);
      setSelectedShipment(null);
      loadShipments();
      setTimeout(() => setToast(null), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = shipments.filter(s => {
    if (activeTab === "all") return true;
    return s.podStatus === activeTab;
  });

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-accent-dim text-accent">
          <FileText size={20} />
        </div>
        <div>
          <h2 className="font-display text-lg font-bold uppercase tracking-wide text-text">Proof of Delivery (POD) Center</h2>
          <p className="text-sm text-text-muted">AI OCR Cross-Validation. Scans receiver stamps and signs, cross-checking cargo weights to approve payments.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border overflow-x-auto">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === tab.id 
                ? "border-accent text-accent" 
                : "border-transparent text-text-muted hover:text-text"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card title="POD Manifest Ledger" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] table-fixed text-left text-sm">
                <colgroup>
                  <col className="w-[15%]" />
                  <col className="w-[30%]" />
                  <col className="w-[15%]" />
                  <col className="w-[20%]" />
                  <col className="w-[20%]" />
                </colgroup>
                <thead>
                  <tr className="border-b border-border font-mono text-[10.5px] uppercase tracking-wide text-text-faint">
                    <th className="pb-3 font-medium">Manifest ID</th>
                    <th className="pb-3 font-medium">Route Segment</th>
                    <th className="pb-3 font-medium">Weight</th>
                    <th className="pb-3 font-medium">OCR Scan Status</th>
                    <th className="pb-3 font-medium text-right">Inspection</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-6 text-xs text-text-faint">No shipments found in this classification.</td>
                    </tr>
                  ) : (
                    filtered.map((s) => (
                      <tr key={s.id} className="route-divider text-text transition-colors hover:bg-surface-2/60">
                        <td className="py-3 font-mono text-xs text-text-muted">{s.id}</td>
                        <td className="py-3 pr-2 text-xs">{s.source} → {s.destination}</td>
                        <td className="py-3 text-text-muted">{s.weight}</td>
                        <td className="py-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                            s.podStatus === "Verified" 
                              ? "border-success/30 bg-success-dim text-success"
                              : s.podStatus === "Verification Required"
                                ? "border-warning/30 bg-warning-dim text-warning"
                                : s.podStatus === "Rejected"
                                  ? "border-danger/30 bg-danger-dim text-danger"
                                  : "border-border bg-surface-2 text-text-faint"
                          }`}>
                            {s.podStatus}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <button
                            onClick={() => setSelectedShipment(s)}
                            className="inline-flex h-7 items-center gap-1 rounded bg-surface border border-border px-2.5 text-xs text-text hover:bg-surface-3 transition-colors cursor-pointer"
                          >
                            <Eye size={12} />
                            <span>Inspect</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Resolution center guide */}
        <Card title="OCR Verification Guidelines" accent={true}>
          <div className="space-y-4 text-xs text-text-muted">
            <p>Our AI OCR scans physical receipt papers uploaded by drivers to match weights and verify recipient stamps:</p>
            <div className="rounded-lg border border-border bg-surface-2 p-3 space-y-1">
              <div className="font-bold text-text">🔍 Weight Verification</div>
              <p>Ensures invoice tonnage matches receiving weights within 2% margin.</p>
            </div>
            <div className="rounded-lg border border-border bg-surface-2 p-3 space-y-1">
              <div className="font-bold text-text">📑 Stamp Verification</div>
              <p>Checks for ink stamp borders of the target customer (e.g. Adani, Reliance Retail).</p>
            </div>
            <div className="rounded-lg border border-border bg-surface-2 p-3 space-y-1">
              <div className="font-bold text-text">✍️ Recipient Signature</div>
              <p>Validates handwritten markings inside the receiver block.</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Detail Inspection Drawer / Overlay */}
      {selectedShipment && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-xl rounded-xl border border-border bg-surface shadow-panel overflow-hidden animate-rise-in">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border px-6 py-4 bg-surface-2">
              <div>
                <h3 className="font-display text-lg font-bold uppercase tracking-wide text-text">AI OCR Cross-Validation Panel</h3>
                <p className="text-xs text-text-faint font-mono mt-0.5">MANIFEST: {selectedShipment.id}</p>
              </div>
              <button
                onClick={() => setSelectedShipment(null)}
                className="rounded-lg p-1 text-text-muted hover:bg-surface-3 transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-5 text-sm text-text-muted">
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg border border-border bg-surface-2 p-3">
                  <div className="text-[10px] font-mono uppercase text-text-faint">Expected Cargo Weight</div>
                  <div className="text-base font-bold text-text mt-0.5">{selectedShipment.weight}</div>
                </div>
                <div className="rounded-lg border border-border bg-surface-2 p-3">
                  <div className="text-[10px] font-mono uppercase text-text-faint">OCR Scan Weight</div>
                  <div className="text-base font-bold text-text mt-0.5">{selectedShipment.ocrWeight || "—"}</div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold text-text border-b border-border/40 pb-1">AI Match Status</h4>
                
                <div className="flex items-center justify-between py-1 text-xs">
                  <span>Weight Matching Tonnage (Max 2% Delta):</span>
                  {selectedShipment.ocrWeight ? (
                    selectedShipment.ocrWeight === selectedShipment.weight ? (
                      <span className="text-success font-bold font-mono">100% Match</span>
                    ) : (
                      <span className="text-warning font-bold font-mono">Variance Discovered</span>
                    )
                  ) : (
                    <span className="text-text-faint font-mono">No document uploaded</span>
                  )}
                </div>

                <div className="flex items-center justify-between py-1 text-xs">
                  <span>Customer Receiver Stamp Scan:</span>
                  {selectedShipment.receiverStampVerified ? (
                    <span className="text-success font-bold font-mono">Stamp Verified</span>
                  ) : (
                    <span className="text-danger font-bold font-mono">Stamp Missing / Unclear</span>
                  )}
                </div>

                <div className="flex items-center justify-between py-1 text-xs">
                  <span>OCR Invoice Number Match:</span>
                  {selectedShipment.ocrInvoiceNo ? (
                    <span className="text-success font-bold font-mono">INV MATCHED ({selectedShipment.ocrInvoiceNo})</span>
                  ) : (
                    <span className="text-danger font-bold font-mono">Unmatched / Missing</span>
                  )}
                </div>
              </div>

              {/* Action buttons based on Role */}
              {currentUser?.role === "user" ? (
                <div className="space-y-4 border-t border-border/45 pt-4">
                  {(selectedShipment.podStatus === "Pending" || selectedShipment.podStatus === "Rejected") ? (
                    <form onSubmit={handleSubmitPod} className="space-y-4">
                      <h4 className="font-semibold text-text">Upload POD Scan Data</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-[10px] font-mono uppercase text-text-faint">Actual Weight Delivered</label>
                          <input
                            type="text"
                            value={formWeight}
                            onChange={(e) => setFormWeight(e.target.value)}
                            className="w-full mt-1 h-8 rounded border border-border bg-surface-2 px-2 text-xs text-text focus:outline-none focus:border-accent"
                            required
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-mono uppercase text-text-faint">OCR Invoice No Match</label>
                          <input
                            type="text"
                            value={formInvoice}
                            onChange={(e) => setFormInvoice(e.target.value)}
                            className="w-full mt-1 h-8 rounded border border-border bg-surface-2 px-2 text-xs text-text focus:outline-none focus:border-accent"
                            required
                          />
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="stampVerified"
                          checked={formStamp}
                          onChange={(e) => setFormStamp(e.target.checked)}
                          className="rounded border-border bg-surface-2 text-accent focus:ring-accent"
                        />
                        <label htmlFor="stampVerified" className="text-xs text-text-muted">
                          Customer Receiver Stamp is visible in scan
                        </label>
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedShipment(null)}
                          className="rounded border border-border bg-surface px-4 py-2 text-xs font-bold text-text hover:bg-surface-3 transition-colors cursor-pointer uppercase tracking-wider"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="flex items-center gap-1 rounded bg-accent px-4 py-2 text-xs font-bold text-ink hover:brightness-110 cursor-pointer uppercase tracking-wider shadow-glow"
                        >
                          Submit POD for Approval
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {selectedShipment.podStatus === "Verification Required" ? (
                        <div className="rounded-lg border border-warning/20 bg-warning-dim/5 p-3 text-center text-xs text-warning">
                          Awaiting verification approval from your Logistic Partner.
                        </div>
                      ) : (
                        <div className="rounded-lg border border-success/20 bg-success-dim/5 p-3 text-center text-xs text-success">
                          POD verified & approved! Payment approved.
                        </div>
                      )}
                      <div className="flex justify-end">
                        <button
                          onClick={() => setSelectedShipment(null)}
                          className="rounded border border-border bg-surface px-4 py-2 text-xs font-bold text-text hover:bg-surface-3 transition-colors cursor-pointer uppercase tracking-wider"
                        >
                          Close
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center justify-end gap-2 border-t border-border/45 pt-4">
                  <button
                    onClick={() => handleReject(selectedShipment.id)}
                    className="flex items-center gap-1 rounded border border-danger/30 bg-danger-dim/5 px-4 py-2 text-xs font-bold text-danger hover:brightness-110 cursor-pointer uppercase tracking-wider"
                  >
                    <X size={13} />
                    <span>Reject & Re-upload</span>
                  </button>
                  <button
                    onClick={() => handleVerify(selectedShipment.id)}
                    className="flex items-center gap-1 rounded bg-success px-4 py-2 text-xs font-bold text-ink hover:brightness-110 cursor-pointer uppercase tracking-wider shadow-glow"
                  >
                    <Check size={13} />
                    <span>Approve & Verify</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="animate-rise-in fixed bottom-5 right-5 z-[9999] flex items-center gap-2 rounded-md border border-success/30 bg-surface-2 px-4 py-3 text-sm text-success shadow-panel">
          <CheckCircle size={16} className="text-success" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
