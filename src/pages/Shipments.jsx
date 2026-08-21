import { useEffect, useState } from "react";
import { Plus, X, CheckCircle2 } from "lucide-react";
import Badge from "../components/Badge";
import Card from "../components/Card";
import AnalogTimePicker from "../components/AnalogTimePicker";
import { getShipments, addShipment } from "../api/client";
import { shipments as initialShipments } from "../data/dummyData";

export default function Shipments() {
  const [shipments, setShipments] = useState(initialShipments);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ source: "", destination: "", weight: "", priority: "Medium", deadline: "" });
  const [toast, setToast] = useState(null);

  useEffect(() => {
    getShipments().then(setShipments);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const created = await addShipment(form);
    setShipments((prev) => [created, ...prev]);
    setForm({ source: "", destination: "", weight: "", priority: "Medium", deadline: "" });
    setShowForm(false);
    setToast(`${created.id} saved to MongoDB and queued for assignment`);
  };


  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="font-mono text-xs uppercase tracking-wide text-text-muted">{shipments.length} shipments tracked</p>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="flex items-center gap-2 rounded-lg bg-accent-dim px-4 py-2 text-sm font-semibold text-accent transition hover:brightness-125"
        >
          {showForm ? <X size={16} /> : <Plus size={16} />}
          {showForm ? "Cancel" : "Add Shipment"}
        </button>
      </div>

      {showForm && (
        <div className="animate-rise-in">
          <div className="ticket-edge-2" />
          <form onSubmit={handleSubmit}>
            <Card padded={false} className="rounded-t-none border-t-0 p-5" eyebrow="New manifest entry">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
                <Input label="Source" value={form.source} onChange={(v) => setForm({ ...form, source: v })} required />
                <Input label="Destination" value={form.destination} onChange={(v) => setForm({ ...form, destination: v })} required />
                <Input label="Weight" placeholder="e.g. 1.5t" value={form.weight} onChange={(v) => setForm({ ...form, weight: v })} required />
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-text-muted">Priority</label>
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
                <AnalogTimePicker label="Deadline" placeholder="Select deadline time..." value={form.deadline} onChange={(v) => setForm({ ...form, deadline: v })} required />
                <button
                  type="submit"
                  className="rounded-lg bg-accent px-4 py-2.5 text-sm font-bold text-ink transition hover:brightness-110 md:col-span-5"
                >
                  Save Shipment
                </button>
              </div>
            </Card>
          </form>
        </div>
      )}

      <Card padded={false} className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] table-fixed text-left text-sm">
            <colgroup>
              <col className="w-[11%]" />
              <col className="w-[27%]" />
              <col className="w-[9%]" />
              <col className="w-[11%]" />
              <col className="w-[16%]" />
              <col className="w-[13%]" />
              <col className="w-[13%]" />
            </colgroup>
            <thead>
              <tr className="border-b border-border font-mono text-[10.5px] uppercase tracking-wide text-text-faint">
                <th className="px-4 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">Route</th>
                <th className="px-4 py-3 font-medium">Weight</th>
                <th className="px-4 py-3 font-medium">Priority</th>
                <th className="px-4 py-3 font-medium">Deadline</th>
                <th className="px-4 py-3 font-medium">Vehicle</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {shipments.map((s) => (
                <tr key={s.id} className="route-divider text-text transition-colors hover:bg-surface-2/60">
                  <td className="truncate px-4 py-3 font-mono text-xs text-text-muted">{s.id}</td>
                  <td className="truncate px-4 py-3">{s.source} → {s.destination}</td>
                  <td className="px-4 py-3 text-text-muted">{s.weight}</td>
                  <td className="px-4 py-3"><Badge tone={s.priority}>{s.priority}</Badge></td>
                  <td className="truncate px-4 py-3 text-text-muted">{s.deadline}</td>
                  <td className="truncate px-4 py-3 font-mono text-xs text-text-muted">{s.vehicle}</td>
                  <td className="px-4 py-3"><Badge tone={s.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {toast && (
        <div className="animate-rise-in fixed bottom-5 right-5 z-[9996] flex items-center gap-2 rounded-md border border-success/30 bg-success-dim px-4 py-3 text-sm text-success shadow-panel">
          <CheckCircle2 size={16} />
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
