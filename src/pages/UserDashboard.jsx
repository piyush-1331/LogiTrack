import { useEffect, useState } from "react";
import { Package, Plus, CheckCircle, Clock, Truck, ShieldAlert } from "lucide-react";
import Badge from "../components/Badge";
import Card from "../components/Card";
import StatCard from "../components/StatCard";
import AnalogTimePicker from "../components/AnalogTimePicker";
import { getShipments, addShipment } from "../api/client";

export default function UserDashboard() {
  const [shipments, setShipments] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ source: "", destination: "", weight: "", priority: "Medium", deadline: "" });
  const [filterStatus, setFilterStatus] = useState("all"); // 'all' | 'pending' | 'transit' | 'delayed'
  const [toast, setToast] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    // Load current user info
    const stored = localStorage.getItem("user");
    if (stored) {
      setCurrentUser(JSON.parse(stored));
    }
    getShipments().then(setShipments);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const created = await addShipment(form);
      setShipments((prev) => [created, ...prev]);
      setForm({ source: "", destination: "", weight: "", priority: "Medium", deadline: "" });
      setShowForm(false);
      setToast(`Shipment ${created.id} requested successfully!`);
    } catch (err) {
      console.error(err);
    }
  };

  // Stats computation
  const totalShipments = shipments.length;
  const pendingCount = shipments.filter(s => s.status === "unassigned" || s.status === "pending").length;
  const transitCount = shipments.filter(s => s.status === "on-time" || s.status === "moving" || s.status === "in-transit").length;
  const completedCount = shipments.filter(s => s.status === "delivered" || s.podStatus === "Verified").length;
  const delayedCount = shipments.filter(s => s.status === "delayed").length;

  const filteredShipments = shipments.filter((s) => {
    if (filterStatus === "all") return true;
    if (filterStatus === "pending") return s.status === "unassigned" || s.status === "pending";
    if (filterStatus === "transit") return s.status === "on-time" || s.status === "moving" || s.status === "in-transit";
    if (filterStatus === "completed") return s.status === "delivered" || s.podStatus === "Verified";
    if (filterStatus === "delayed") return s.status === "delayed";
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-xl border border-border bg-surface shadow-panel p-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 bottom-0 w-[4px] bg-accent" />
        <h2 className="font-display text-xl font-bold uppercase tracking-wide text-text mb-1">
          Welcome back, {currentUser?.name || "Client Operator"}
        </h2>
        <p className="text-sm text-text-muted">
          Access Role: <span className="font-mono text-accent text-xs font-bold uppercase">{currentUser?.role}</span> · Terminal online. Book and track your shipments below.
        </p>
      </div>

      {/* Mini Stats Grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5 animate-fade-in">
        <StatCard
          icon={Package}
          label="Total Requests"
          value={totalShipments}
          accent={filterStatus === "all" ? "text-accent border-accent" : "text-text-muted"}
          onClick={() => setFilterStatus("all")}
        />
        <StatCard
          icon={Clock}
          label="Awaiting Assign"
          value={pendingCount}
          accent={filterStatus === "pending" ? "text-warning border-warning" : "text-text-muted"}
          onClick={() => setFilterStatus("pending")}
        />
        <StatCard
          icon={Truck}
          label="In Transit"
          value={transitCount}
          accent={filterStatus === "transit" ? "text-success border-success" : "text-text-muted"}
          onClick={() => setFilterStatus("transit")}
        />
        <StatCard
          icon={CheckCircle}
          label="Completed Trips"
          value={completedCount}
          accent={filterStatus === "completed" ? "text-success border-success" : "text-text-muted"}
          onClick={() => setFilterStatus("completed")}
        />
        <StatCard
          icon={ShieldAlert}
          label="Delayed Alerts"
          value={delayedCount}
          accent={filterStatus === "delayed" ? "text-danger border-danger" : "text-text-muted"}
          onClick={() => setFilterStatus("delayed")}
        />
      </div>

      {/* Request Shipment & Shipment list */}
      <div className="flex items-center justify-between">
        <h3 className="font-display text-lg font-bold uppercase tracking-wide text-text">
          Your Shipment Manifests
        </h3>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-ink transition hover:bg-accent/90 cursor-pointer shadow-glow"
        >
          {showForm ? "Cancel Request" : "Request New Shipment"}
        </button>
      </div>

      {showForm && (
        <div className="animate-rise-in">
          <form onSubmit={handleSubmit}>
            <Card padded={true} eyebrow="New shipment order" title="Request Cargo Placement">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
                <Input label="Pickup Location (Source)" value={form.source} onChange={(v) => setForm({ ...form, source: v })} required />
                <Input label="Delivery Location (Destination)" value={form.destination} onChange={(v) => setForm({ ...form, destination: v })} required />
                <Input label="Total Weight" placeholder="e.g. 1.5t" value={form.weight} onChange={(v) => setForm({ ...form, weight: v })} required />
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-text-muted">Required Priority</label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                    className="rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm text-text focus:border-accent focus:outline-none"
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                    <option>Critical</option>
                  </select>
                </div>
                <AnalogTimePicker
                  label="Delivery Deadline"
                  placeholder="Select deadline time..."
                  value={form.deadline}
                  onChange={(v) => setForm({ ...form, deadline: v })}
                  required
                />
                
                <button
                  type="submit"
                  className="rounded-lg bg-accent py-3 text-sm font-bold uppercase tracking-wider text-ink transition hover:bg-accent/90 md:col-span-5 cursor-pointer shadow-glow mt-2"
                >
                  Book Shipment
                </button>
              </div>
            </Card>
          </form>
        </div>
      )}

      {/* Shipment Manifest List */}
      <Card padded={false} className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] table-fixed text-left text-sm">
            <colgroup>
              <col className="w-[12%]" />
              <col className="w-[28%]" />
              <col className="w-[10%]" />
              <col className="w-[12%]" />
              <col className="w-[18%]" />
              <col className="w-[20%]" />
            </colgroup>
            <thead>
              <tr className="border-b border-border font-mono text-[10.5px] uppercase tracking-wide text-text-faint">
                <th className="px-4 py-3 font-medium">Manifest ID</th>
                <th className="px-4 py-3 font-medium">Route Segment</th>
                <th className="px-4 py-3 font-medium">Cargo Weight</th>
                <th className="px-4 py-3 font-medium">Priority</th>
                <th className="px-4 py-3 font-medium">Target Deadline</th>
                <th className="px-4 py-3 font-medium">Assignment Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredShipments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-6 text-xs text-text-faint">
                    {filterStatus === "all"
                      ? 'No shipments requested yet. Click "Request New Shipment" to begin.'
                      : 'No shipments match the selected filter.'}
                  </td>
                </tr>
              ) : (
                filteredShipments.map((s) => (
                  <tr key={s.id} className="route-divider text-text transition-colors hover:bg-surface-2/60">
                    <td className="truncate px-4 py-3 font-mono text-xs text-text-muted">{s.id}</td>
                    <td className="truncate px-4 py-3">{s.source} → {s.destination}</td>
                    <td className="px-4 py-3 text-text-muted">{s.weight}</td>
                    <td className="px-4 py-3"><Badge tone={s.priority}>{s.priority}</Badge></td>
                    <td className="truncate px-4 py-3 text-text-muted">{s.deadline}</td>
                    <td className="px-4 py-3 flex items-center gap-2">
                      <Badge tone={s.status} />
                      {s.vehicle !== "Unassigned" && (
                        <span className="font-mono text-[11px] text-text-faint">
                          ({s.vehicle})
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Grid of Client Operations dossier, approved payments, and active alerts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column: Self-Compliance & Profile */}
        <Card title="Self-Compliance Dossier" eyebrow="Client Operations Profile">
          <div className="space-y-4 text-xs">
            <div className="flex justify-between border-b border-border/50 pb-2">
              <span className="text-text-faint">Preferred Fleet Body:</span>
              <span className="font-semibold text-text">20ft Close-Body Container</span>
            </div>
            <div className="flex justify-between border-b border-border/50 pb-2">
              <span className="text-text-faint">Avg. Inbound Load Size:</span>
              <span className="font-semibold text-text">1.8 Tonnes</span>
            </div>
            <div className="flex justify-between border-b border-border/50 pb-2">
              <span className="text-text-faint">Standard Slot Window:</span>
              <span className="font-mono font-semibold text-accent">09:00 AM — 01:00 PM</span>
            </div>
            <div className="flex justify-between border-b border-border/50 pb-2">
              <span className="text-text-faint">Invoice Due Limit:</span>
              <span className="font-semibold text-text">Net 30 Days</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-text-faint">Required Documents:</span>
              <span className="px-2 py-0.5 rounded bg-success-dim/15 border border-success/20 text-success text-[10px] font-mono">Invoice, COA, Lorry Receipt</span>
            </div>
          </div>
        </Card>

        {/* Middle Column: Approved Payments & Ledger */}
        <Card title="Approved Payments" eyebrow="Audited Invoices">
          <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
            {shipments.filter(s => s.reconStatus === "Reconciled").length === 0 ? (
              <p className="text-xs text-text-faint text-center p-3">No payments approved yet</p>
            ) : (
              shipments.filter(s => s.reconStatus === "Reconciled").map(s => (
                <div key={s.id} className="flex items-center justify-between rounded-lg border border-border/40 bg-surface-2/30 px-3 py-2 text-xs">
                  <div>
                    <span className="font-mono font-bold text-text-muted">{s.id}</span>
                    <span className="text-[10px] text-text-faint ml-2">{s.source} → {s.destination}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-success font-semibold">₹{s.erpCost?.toLocaleString() || "12,500"}</span>
                    <span className="px-1.5 py-0.5 rounded bg-success-dim/10 text-success text-[9px] font-semibold">Approved</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Right Column: Alerts Board (For Self) */}
        <Card title="Active Client Alerts" eyebrow="Operations Center pings">
          <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
            {[
              { id: 1, level: "success", text: "Discrepancy resolved on SH-4471. Invoice sent to ERP." },
              { id: 2, level: "warning", text: "SH-4472 delivery delayed. Contacting Bhiwandi Gatekeeper." },
              { id: 3, level: "danger", text: "SH-4475 pending: require preferred container trailer body." }
            ].map(a => (
              <div key={a.id} className="flex items-start gap-2 rounded border border-border/50 bg-surface-2/30 p-2 text-xs">
                <span className={`h-1.5 w-1.5 shrink-0 rounded-full mt-1.5 ${
                  a.level === "success" ? "bg-success" : a.level === "warning" ? "bg-warning" : "bg-danger"
                }`} />
                <p className="text-[11px] text-text-muted leading-tight">{a.text}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {toast && (
        <div className="animate-rise-in fixed bottom-5 right-5 z-[9996] flex items-center gap-2 rounded-md border border-success/30 bg-success-dim px-4 py-3 text-sm text-success shadow-panel">
          <CheckCircle size={16} />
          {toast}
        </div>
      )}
    </div>
  );
}

function Input({ label, ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-text-muted">{label}</label>
      <input
        {...props}
        onChange={(e) => props.onChange(e.target.value)}
        className="rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm text-text placeholder:text-text-faint focus:border-accent focus:outline-none"
      />
    </div>
  );
}
