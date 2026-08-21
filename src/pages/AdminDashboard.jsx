import { useEffect, useState } from "react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, BarChart, Bar,
} from "recharts";
import { Shield, Check, X, AlertCircle, MapPin, Database, Truck, Package, AlertTriangle, Users, Clock, ShieldAlert, IndianRupee } from "lucide-react";
import { getAnalytics, getVehicles, getLogisticsList, approveLogistic, getStats, getShipments, getAlerts, getDetentions, getCompliances, getTransporters } from "../api/client";
import { stats as fallbackStats } from "../data/dummyData";
import { costTrend as fallbackCostTrend, utilization as fallbackUtilization, delaysByRegion as fallbackDelaysByRegion } from "../data/dummyData";
import Card from "../components/Card";
import LiveMap from "../components/LiveMap";
import Badge from "../components/Badge";
import StatCard from "../components/StatCard";

const PIE_COLORS = ["#d97706", "#94907f", "#ea580c"];

const tooltipStyle = {
  background: "#161b22",
  border: "1px solid #30363d",
  borderRadius: 8,
  fontSize: 12,
  color: "#e6edf3",
  boxShadow: "0 16px 32px -20px rgba(0,0,0,0.5)",
};

export default function AdminDashboard() {
  const [vehicles, setVehicles] = useState([]);
  const [stats, setStats] = useState(fallbackStats);
  const [shipments, setShipments] = useState([]);
  const [aiAlerts, setAiAlerts] = useState([]);
  const [detentions, setDetentions] = useState([]);
  const [compliances, setCompliances] = useState([]);
  const [transporters, setTransporters] = useState([]);
  const [analyticsData, setAnalyticsData] = useState({
    costTrend: fallbackCostTrend,
    utilization: fallbackUtilization,
    delaysByRegion: fallbackDelaysByRegion,
  });
  const [logistics, setLogistics] = useState([]);
  const [activeModal, setActiveModal] = useState(null); // 'vehicles' | 'shipments' | 'logistics' | 'delayed'
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    getVehicles().then(setVehicles);
    getAnalytics().then(setAnalyticsData);
    getStats().then(setStats);
    getShipments().then(setShipments);
    getAlerts().then(setAiAlerts);
    getDetentions().then(setDetentions);
    getCompliances().then(setCompliances);
    getTransporters().then(setTransporters).catch(err => console.error(err));
    loadLogistics();
  }, []);

  const loadLogistics = async () => {
    try {
      const list = await getLogisticsList();
      setLogistics(list);
    } catch (err) {
      console.error("Failed to load logistics:", err);
    }
  };

  const handleApprove = async (id, name) => {
    try {
      setErrorMsg("");
      setSuccessMsg("");
      await approveLogistic(id);
      setSuccessMsg(`Approved logistic partner: ${name}`);
      loadLogistics();
    } catch (err) {
      setErrorMsg(err.message || "Failed to approve logistic partner.");
    }
  };

  const pendingLogistics = logistics.filter(l => l.status === "pending");
  const approvedLogistics = logistics.filter(l => l.status === "approved");

  // Calculations
  const activeShipmentCount = shipments.length || stats.activeShipments;
  const availableFleetCount = vehicles.filter(v => v.status === "idle").length;
  const pendingPodCount = shipments.filter(s => s.podStatus === "Verification Required" || s.podStatus === "Pending").length;
  const detentionCostSum = detentions.reduce((sum, item) => sum + item.accruedCost, 0) || 95000;
  const triageBacklogCount = compliances.filter(c => c.status === "Expired").length + shipments.filter(s => s.status === "delayed").length;

  return (
    <>
      <div className="space-y-6">
      {/* Sodium Amber Alert Ticker */}
      {aiAlerts.length > 0 && (
        <div className="overflow-hidden rounded-lg border border-accent/25 bg-accent-dim/10 py-2.5 px-4 flex items-center gap-3">
          <span className="flex h-2 w-2 shrink-0 rounded-full bg-accent pulse-dot" />
          <span className="font-mono text-xs font-bold text-accent uppercase tracking-wider shrink-0">CORRIDOR ALERTS:</span>
          <div className="w-full relative overflow-hidden h-4">
            <div className="absolute flex gap-12 whitespace-nowrap animate-marquee text-xs text-accent font-semibold">
              {aiAlerts.map((a, i) => (
                <span key={i}>⚠️ {a.text}</span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Messages */}
      {successMsg && (
        <div className="flex items-center gap-2 rounded-lg border border-success/20 bg-success-dim/10 p-4 text-sm text-success animate-fade-in">
          <Check size={18} className="shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="flex items-center gap-2 rounded-lg border border-danger/20 bg-danger-dim/10 p-4 text-sm text-danger animate-fade-in">
          <AlertCircle size={18} className="shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatCard icon={Package} label="Active Shipments" value={activeShipmentCount} accent="text-accent" onClick={() => setActiveModal("shipments")} />
        <StatCard icon={Truck} label="Available Fleet" value={availableFleetCount} accent="text-success" onClick={() => setActiveModal("vehicles")} />
        <StatCard icon={Clock} label="Pending POD Verify" value={pendingPodCount} accent="text-warning" onClick={() => setActiveModal("delayed")} />
        <StatCard icon={IndianRupee} label="Accrued Detention" value={`₹${(detentionCostSum / 1000).toFixed(0)}k`} accent="text-danger" />
        <StatCard icon={ShieldAlert} label="Triage Queue" value={triageBacklogCount} accent="text-accent" onClick={() => setActiveModal("logistics")} />
      </div>

      {/* Main Grid: Logitics Approval Queue & Carrier Summary */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Logistics approval card */}
        <Card title="Logistic Partners Queue" className="lg:col-span-1" accent={true}>
          <div className="space-y-5">
            {/* Pending Section */}
            <div>
              <h3 className="font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted mb-3">
                Pending Approval ({pendingLogistics.length})
              </h3>
              {pendingLogistics.length === 0 ? (
                <p className="text-xs text-text-faint bg-surface-2/40 border border-border/50 rounded-lg p-4 text-center">
                  No pending logistic requests
                </p>
              ) : (
                <div className="space-y-2">
                  {pendingLogistics.map(l => (
                    <div key={l._id} className="flex items-center justify-between rounded-lg border border-border bg-surface-2 p-3.5 transition-all hover:bg-surface-3/30">
                      <div>
                        <div className="text-sm font-bold text-text truncate max-w-[150px]" title={l.name}>{l.name}</div>
                        <div className="text-[11px] text-text-faint truncate max-w-[150px]" title={l.email}>{l.email}</div>
                      </div>
                      <button
                        onClick={() => handleApprove(l._id, l.name)}
                        className="flex h-8 items-center gap-1.5 rounded bg-accent px-3 text-xs font-semibold text-ink transition-colors hover:bg-accent/90 cursor-pointer shadow-glow"
                      >
                        <Check size={14} />
                        <span>Accept</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Approved Section */}
            <div>
              <h3 className="font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted mb-3">
                Active Providers ({approvedLogistics.length})
              </h3>
              {approvedLogistics.length === 0 ? (
                <p className="text-xs text-text-faint text-center p-3">No active providers</p>
              ) : (
                <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                  {approvedLogistics.map(l => (
                    <div key={l._id} className="flex items-center justify-between rounded-lg border border-border/60 bg-surface-2/30 p-2.5 text-xs">
                      <div>
                        <div className="font-semibold text-text-muted">{l.name}</div>
                        <div className="text-[10px] text-text-faint">{l.email}</div>
                      </div>
                      <div className="flex items-center gap-1 text-[10px] font-semibold text-success bg-success-dim/15 px-2 py-0.5 rounded border border-success/20">
                        <Check size={10} />
                        <span>Approved</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Card>

        {/* Carrier Snapshot instead of Map */}
        <Card title="Active Carriers & Tiers" className="lg:col-span-2" eyebrow="Carrier Scorecards Overview">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs table-fixed">
              <colgroup>
                <col className="w-[30%]" />
                <col className="w-[15%]" />
                <col className="w-[20%]" />
                <col className="w-[15%]" />
                <col className="w-[20%]" />
              </colgroup>
              <thead>
                <tr className="border-b border-border font-mono text-[9px] uppercase tracking-wider text-text-faint">
                  <th className="pb-2 font-medium">Carrier</th>
                  <th className="pb-2 font-medium text-center">Tier</th>
                  <th className="pb-2 font-medium text-center">Acceptance</th>
                  <th className="pb-2 font-medium text-center">On-Time</th>
                  <th className="pb-2 font-medium text-right">Preferred Route</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { name: "Gujarat Logistics", tier: "Tier-1", acceptance: "98%", onTime: "96%", route: "Ahmedabad corridor" },
                  { name: "Western Fleet Corp", tier: "Tier-1", acceptance: "95%", onTime: "92%", route: "Mumbai Expressway" },
                  { name: "Maha Roadlines", tier: "Tier-2", acceptance: "92%", onTime: "89%", route: "Pune-Surat Bypass" },
                  { name: "Apex Transporters", tier: "Tier-3", acceptance: "88%", onTime: "90%", route: "Rajkot Corridor" }
                ].map((carrier, idx) => (
                  <tr key={idx} className="border-b border-border/30 last:border-0 hover:bg-surface-2/40">
                    <td className="py-2.5 font-bold text-text truncate pr-2">{carrier.name}</td>
                    <td className="py-2.5 text-center">
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase ${
                        carrier.tier === "Tier-1" ? "bg-success-dim/20 text-success" : "bg-warning-dim/20 text-warning"
                      }`}>{carrier.tier}</span>
                    </td>
                    <td className="py-2.5 text-center font-mono font-semibold text-text-muted">{carrier.acceptance}</td>
                    <td className="py-2.5 text-center font-mono font-semibold text-text-muted">{carrier.onTime}</td>
                    <td className="py-2.5 text-right text-text-faint truncate">{carrier.route}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Analytics charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Cost vs Savings */}
        <Card title="Transportation Cost vs. AI Savings" className="lg:col-span-2">
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={analyticsData.costTrend}>
              <defs>
                <linearGradient id="cost" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#dc2626" stopOpacity={0.32} />
                  <stop offset="100%" stopColor="#dc2626" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="savings" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#65a30d" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#65a30d" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#212830" vertical={false} />
              <XAxis dataKey="month" stroke="#94907f" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="#94907f" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="cost" stroke="#dc2626" fill="url(#cost)" strokeWidth={2} name="Cost (₹)" />
              <Area type="monotone" dataKey="savings" stroke="#65a30d" fill="url(#savings)" strokeWidth={2} name="AI Savings (₹)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* Utilization & Delays */}
        <Card title="Vehicle Utilization">
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={analyticsData.utilization} dataKey="value" nameKey="name" innerRadius={45} outerRadius={70} paddingAngle={3}>
                {analyticsData.utilization.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} stroke="none" />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-2 flex flex-wrap justify-center gap-3 text-[11px] text-text-muted">
            {analyticsData.utilization.map((u, i) => (
              <span key={u.name} className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full" style={{ background: PIE_COLORS[i] }} />
                {u.name} — {u.value}%
              </span>
            ))}
          </div>
        </Card>
      </div>
    </div>

      {/* Detail Modal Overlay */}
      {activeModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fade-in">
          <div className="relative w-full max-w-4xl max-h-[85vh] flex flex-col rounded-xl border border-border bg-surface shadow-panel overflow-hidden animate-rise-in">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-border px-6 py-4 bg-surface-2">
              <div>
                <h3 className="font-display text-lg font-bold uppercase tracking-wide text-text">
                  {activeModal === "vehicles" && "Active Fleet Vehicles Telemetry"}
                  {activeModal === "shipments" && "Total Registered Shipments"}
                  {activeModal === "delayed" && "Delayed Shipments Report"}
                  {activeModal === "logistics" && "Logistic Partners Directory"}
                </h3>
                <p className="text-xs text-text-faint font-mono mt-0.5">
                  ADMINISTRATIVE CONTROL TELEMETRY · REALTIME
                </p>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="rounded-lg p-1.5 text-text-muted hover:bg-surface-3 hover:text-text transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {activeModal === "vehicles" && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-border font-mono text-[10px] uppercase text-text-faint">
                        <th className="pb-2 font-medium">Vehicle ID</th>
                        <th className="pb-2 font-medium">Driver</th>
                        <th className="pb-2 font-medium">Route</th>
                        <th className="pb-2 font-medium">Load %</th>
                        <th className="pb-2 font-medium">ETA</th>
                        <th className="pb-2 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {vehicles.map((v) => (
                        <tr key={v.id} className="border-b border-border/40 py-2.5 text-text-muted hover:bg-surface-2/40">
                          <td className="py-2.5 font-mono text-xs text-text">{v.id}</td>
                          <td className="py-2.5">{v.driver}</td>
                          <td className="py-2.5">{v.route}</td>
                          <td className="py-2.5 font-mono">{v.load}%</td>
                          <td className="py-2.5 text-text-faint">{v.eta}</td>
                          <td className="py-2.5"><Badge tone={v.status} pulse={v.status === 'moving'} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {activeModal === "shipments" && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-border font-mono text-[10px] uppercase text-text-faint">
                        <th className="pb-2 font-medium">Manifest ID</th>
                        <th className="pb-2 font-medium">Route Segment</th>
                        <th className="pb-2 font-medium">Cargo Weight</th>
                        <th className="pb-2 font-medium">Priority</th>
                        <th className="pb-2 font-medium">Deadline</th>
                        <th className="pb-2 font-medium">Vehicle</th>
                        <th className="pb-2 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {shipments.map((s) => (
                        <tr key={s.id} className="border-b border-border/40 py-2.5 text-text-muted hover:bg-surface-2/40">
                          <td className="py-2.5 font-mono text-xs text-text">{s.id}</td>
                          <td className="py-2.5">{s.source} → {s.destination}</td>
                          <td className="py-2.5">{s.weight}</td>
                          <td className="py-2.5"><Badge tone={s.priority}>{s.priority}</Badge></td>
                          <td className="py-2.5 text-text-faint">{s.deadline}</td>
                          <td className="py-2.5 font-mono text-xs">{s.vehicle}</td>
                          <td className="py-2.5"><Badge tone={s.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {activeModal === "delayed" && (
                <div className="overflow-x-auto">
                  {shipments.filter(s => s.status === "delayed").length === 0 ? (
                    <p className="text-center text-text-faint py-6 text-xs font-mono">No delayed shipments registered</p>
                  ) : (
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-border font-mono text-[10px] uppercase text-text-faint">
                          <th className="pb-2 font-medium">Manifest ID</th>
                          <th className="pb-2 font-medium">Route Segment</th>
                          <th className="pb-2 font-medium">Weight</th>
                          <th className="pb-2 font-medium">Priority</th>
                          <th className="pb-2 font-medium">Deadline</th>
                          <th className="pb-2 font-medium">Vehicle</th>
                          <th className="pb-2 font-medium">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {shipments.filter(s => s.status === "delayed").map((s) => (
                          <tr key={s.id} className="border-b border-border/40 py-2.5 text-text-muted hover:bg-surface-2/40">
                            <td className="py-2.5 font-mono text-xs text-text">{s.id}</td>
                            <td className="py-2.5">{s.source} → {s.destination}</td>
                            <td className="py-2.5">{s.weight}</td>
                            <td className="py-2.5"><Badge tone={s.priority}>{s.priority}</Badge></td>
                            <td className="py-2.5 text-text-faint">{s.deadline}</td>
                            <td className="py-2.5 font-mono text-xs">{s.vehicle}</td>
                            <td className="py-2.5"><Badge tone={s.status} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}

              {activeModal === "logistics" && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-border font-mono text-[10px] uppercase text-text-faint">
                        <th className="pb-2 font-medium">Partner Name</th>
                        <th className="pb-2 font-medium">Authorized Email</th>
                        <th className="pb-2 font-medium">Registered Date</th>
                        <th className="pb-2 font-medium">Status</th>
                        <th className="pb-2 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {logistics.map((l) => (
                        <tr key={l._id} className="border-b border-border/40 py-2.5 text-text-muted hover:bg-surface-2/40">
                          <td className="py-2.5 font-semibold text-text">{l.name}</td>
                          <td className="py-2.5 font-mono text-xs">{l.email}</td>
                          <td className="py-2.5 text-text-faint">{new Date(l.createdAt).toLocaleDateString()}</td>
                          <td className="py-2.5">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                              l.status === 'approved' 
                                ? 'border-success/20 bg-success-dim/10 text-success' 
                                : 'border-warning/20 bg-warning-dim/10 text-warning'
                            }`}>
                              {l.status}
                            </span>
                          </td>
                          <td className="py-2.5">
                            {l.status === 'pending' ? (
                              <button
                                onClick={() => {
                                  handleApprove(l._id, l.name);
                                  setActiveModal(null);
                                }}
                                className="px-2.5 py-1 bg-accent text-ink rounded text-xs font-bold transition hover:bg-accent/90 cursor-pointer shadow-glow"
                              >
                                Approve
                              </button>
                            ) : (
                              <span className="text-[10px] text-text-faint">Access Active</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="border-t border-border px-6 py-3 bg-surface-2 flex justify-end">
              <button
                onClick={() => setActiveModal(null)}
                className="rounded-lg border border-border bg-surface px-4 py-2 text-xs font-semibold text-text hover:bg-surface-3 transition-colors cursor-pointer"
              >
                Close Report
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
