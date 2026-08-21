import { useEffect, useState } from "react";
import { Truck, Package, AlertTriangle, RotateCcw, IndianRupee, Check, AlertCircle, X, Clock, ShieldAlert, Send } from "lucide-react";
import StatCard from "../components/StatCard";
import Badge from "../components/Badge";
import Card from "../components/Card";
import LiveMap from "../components/LiveMap";
import { getStats, getAlerts, getVehicles, getUsersList, approveUser, getShipments, getDetentions, getCompliances, sendGateAlert, renewCompliance, updatePodStatus } from "../api/client";
import { stats as fallbackStats, aiAlerts as fallbackAlerts, vehicles as fallbackVehicles } from "../data/dummyData";

export default function LogisticDashboard() {
  const [stats, setStats] = useState(fallbackStats);
  const [aiAlerts, setAiAlerts] = useState(fallbackAlerts);
  const [vehicles, setVehicles] = useState(fallbackVehicles);
  const [shipments, setShipments] = useState([]);
  const [detentions, setDetentions] = useState([]);
  const [compliances, setCompliances] = useState([]);
  const [exceptions, setExceptions] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [activeModal, setActiveModal] = useState(null); // 'vehicles' | 'shipments' | 'delayed' | 'empty' | 'savings'
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    getStats().then(setStats);
    getAlerts().then(setAiAlerts);
    getVehicles().then(setVehicles);
    getShipments().then(setShipments);
    getDetentions().then(setDetentions);
    getCompliances().then(setCompliances);
    loadUsers();
    
    // Seed triage action board exceptions
    setExceptions([
      { id: "exc-1", type: "Demurrage risk", target: "Bhiwandi Hub", desc: "T-102 delay triggers demurrage penalty in 1.5h.", status: "Active", urgency: "Critical", actionText: "Warn Gatekeeper", actionType: "demurrage", payload: "Bhiwandi Hub" },
      { id: "exc-2", type: "Compliance failure", target: "T-103", desc: "RC document is currently EXPIRED.", status: "Active", urgency: "High", actionText: "Renew RC", actionType: "compliance", payload: "T-103" },
      { id: "exc-3", type: "POD Discrepancy", target: "SH-4472", desc: "AI OCR weight difference on receiver stamp.", status: "Active", urgency: "Medium", actionText: "Request Driver Re-upload", actionType: "pod", payload: "SH-4472" }
    ]);
  }, []);

  const loadUsers = async () => {
    try {
      const stored = localStorage.getItem("user");
      const currentLogistic = stored ? JSON.parse(stored) : null;
      const list = await getUsersList(currentLogistic?.id || currentLogistic?._id);
      setUsers(list);
    } catch (err) {
      console.error("Failed to load users:", err);
    }
  };

  const handleApproveUser = async (id, name) => {
    try {
      setErrorMsg("");
      setSuccessMsg("");
      await approveUser(id);
      setSuccessMsg(`Approved client user: ${name}`);
      loadUsers();
    } catch (err) {
      setErrorMsg(err.message || "Failed to approve user.");
    }
  };

  const handleResolveTriage = async (id, type, payload) => {
    try {
      setErrorMsg("");
      setSuccessMsg("");
      if (type === "demurrage") {
        const res = await sendGateAlert(payload);
        setSuccessMsg(res.message);
      } else if (type === "compliance") {
        const res = await renewCompliance(payload);
        setSuccessMsg(`RTO RC renewed for vehicle ${payload}!`);
      } else if (type === "pod") {
        const res = await updatePodStatus(payload, "Pending", false);
        setSuccessMsg(`WhatsApp re-upload notification sent to driver for shipment ${payload}.`);
      }
      
      setExceptions(prev => prev.map(ex => ex.id === id ? { ...ex, status: "Resolved" } : ex));
    } catch (err) {
      setErrorMsg(err.message || "Action failed.");
    }
  };

  const pendingUsers = users.filter(u => u.status === "pending");
  const approvedUsers = users.filter(u => u.status === "approved");

  // Filter vehicles based on approved users and selected user selection
  const getFilteredVehicles = () => {
    if (approvedUsers.length === 0) return [];
    
    if (selectedUser) {
      const idx = approvedUsers.findIndex(u => u._id === selectedUser._id);
      // Give first user T-101, T-102, T-103, other user gets T-104, T-105, T-106
      if (idx === 0) {
        return vehicles.filter(v => ["T-101", "T-102", "T-103"].includes(v.id));
      } else {
        return vehicles.filter(v => ["T-104", "T-105", "T-106"].includes(v.id));
      }
    } else {
      // union of vehicles belonging to all approved users
      const allowedIds = [];
      if (approvedUsers.length > 0) allowedIds.push("T-101", "T-102", "T-103");
      if (approvedUsers.length > 1) allowedIds.push("T-104", "T-105", "T-106");
      return vehicles.filter(v => allowedIds.includes(v.id));
    }
  };

  const filteredVehicles = getFilteredVehicles();
  const filteredShipments = shipments.filter(s => filteredVehicles.some(v => v.id === s.vehicle));

  // Calculations
  const activeShipmentCount = filteredShipments.length;
  const availableFleetCount = filteredVehicles.filter(v => v.status === "idle").length;
  const pendingPodCount = filteredShipments.filter(s => s.podStatus === "Verification Required" || s.podStatus === "Pending").length;
  const detentionCostSum = detentions.reduce((sum, item) => sum + item.accruedCost, 0) || 95000;
  const triageBacklog = exceptions.filter(e => e.status === "Active").length;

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
        <StatCard icon={IndianRupee} label="Accrued Detention" value={`₹${(detentionCostSum / 1000).toFixed(0)}k`} accent="text-danger" onClick={() => setActiveModal("empty")} />
        <StatCard icon={ShieldAlert} label="Triage Queue" value={triageBacklog} accent="text-accent" onClick={() => setActiveModal("savings")} />
      </div>

      {/* Triage Action Board Exception list */}
      <Card title="Triage Action Board" accent={true}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {exceptions.map(ex => (
            <div 
              key={ex.id} 
              className={`p-3.5 rounded-lg border bg-surface-2 flex flex-col justify-between gap-3 transition-all ${
                ex.status === "Resolved" 
                  ? "border-border/30 opacity-40" 
                  : ex.urgency === "Critical" 
                    ? "border-danger/40 bg-danger-dim/5"
                    : "border-warning/30 bg-warning-dim/5"
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold uppercase ${
                    ex.urgency === "Critical" ? "bg-danger text-ink" : "bg-warning text-ink"
                  }`}>
                    {ex.urgency}
                  </span>
                  <span className="text-[10px] font-mono text-text-faint">{ex.type}</span>
                </div>
                <h4 className="text-xs font-bold text-text">{ex.target}</h4>
                <p className="text-[11px] text-text-muted leading-relaxed">{ex.desc}</p>
              </div>

              {ex.status === "Resolved" ? (
                <div className="text-[10px] text-success font-semibold text-center py-1">Resolved</div>
              ) : (
                <button
                  onClick={() => handleResolveTriage(ex.id, ex.actionType, ex.payload)}
                  className="w-full flex h-7 items-center justify-center gap-1 rounded bg-accent text-[10px] font-bold text-ink uppercase tracking-wider transition hover:brightness-110 cursor-pointer shadow-glow"
                >
                  <Send size={10} />
                  <span>{ex.actionText}</span>
                </button>
              )}
            </div>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left column: Live map */}
        <Card
          className="lg:col-span-2"
          eyebrow="Sector 4 · Gujarat–Maharashtra corridor"
          title="Live Logistics Map"
          action={
            <span className="flex items-center gap-1.5 font-mono text-[11px] text-text-faint">
              <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-success text-success" />
              GPS Active
            </span>
          }
        >
          <LiveMap vehicles={filteredVehicles} height="360px" />
        </Card>

        {/* Right column: User Registrations approval list */}
        <Card title="User Registration Requests" className="h-full">
          <div className="space-y-5">
            <div>
              <h3 className="font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted mb-3">
                Pending Approval ({pendingUsers.length})
              </h3>
              {pendingUsers.length === 0 ? (
                <p className="text-xs text-text-faint bg-surface-2/40 border border-border/50 rounded-lg p-4 text-center">
                  No pending user requests
                </p>
              ) : (
                <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                  {pendingUsers.map(u => (
                    <div key={u._id} className="flex items-center justify-between rounded-lg border border-border bg-surface-2 p-3 transition-all hover:bg-surface-3/30">
                      <div className="truncate pr-2">
                        <div className="text-xs font-bold text-text truncate max-w-[140px]" title={u.name}>{u.name}</div>
                        <div className="text-[10px] text-text-faint truncate max-w-[140px]" title={u.email}>{u.email}</div>
                      </div>
                      <button
                        onClick={() => handleApproveUser(u._id, u.name)}
                        className="flex h-7 items-center gap-1 rounded bg-accent px-2.5 text-[11px] font-semibold text-ink transition-colors hover:bg-accent/90 cursor-pointer shadow-glow"
                      >
                        <Check size={12} />
                        <span>Accept</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted mb-3">
                Approved Users ({approvedUsers.length})
              </h3>
              {approvedUsers.length === 0 ? (
                <p className="text-xs text-text-faint text-center p-3">No approved users yet</p>
              ) : (
                <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                  {approvedUsers.map(u => (
                    <div 
                      key={u._id} 
                      onClick={() => setSelectedUser(prev => prev?._id === u._id ? null : u)}
                      className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs cursor-pointer transition-all ${
                        selectedUser?._id === u._id 
                          ? "border-accent bg-accent-dim/15" 
                          : "border-border/40 bg-surface-2/30 hover:bg-surface-2/50"
                      }`}
                    >
                      <div className="truncate">
                        <span className="font-semibold text-text-muted">{u.name}</span>
                        <span className="text-[9px] text-text-faint ml-2 font-mono">({u.email})</span>
                      </div>
                      <div className={`flex items-center gap-0.5 text-[9px] font-semibold px-1.5 py-0.5 rounded ${
                        selectedUser?._id === u._id ? "bg-accent text-ink font-bold" : "bg-success-dim/10 text-success"
                      }`}>
                        {selectedUser?._id === u._id ? <span>Selected</span> : <span>Active</span>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Fleet snapshot */}
        <Card title="Fleet Snapshot" className="lg:col-span-2 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[500px] table-fixed text-left text-sm">
              <colgroup>
                <col className="w-[16%]" />
                <col className="w-[24%]" />
                <col className="w-[30%]" />
                <col className="w-[15%]" />
                <col className="w-[15%]" />
              </colgroup>
              <thead>
                <tr className="border-b border-border font-mono text-[10.5px] uppercase tracking-wide text-text-faint">
                  <th className="pb-3 font-medium">Vehicle</th>
                  <th className="pb-3 font-medium">Driver</th>
                  <th className="pb-3 font-medium">Route</th>
                  <th className="pb-3 font-medium">ETA</th>
                  <th className="pb-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredVehicles.map((v) => (
                  <tr key={v.id} className="route-divider text-text transition-colors hover:bg-surface-2/60">
                    <td className="truncate py-3 pr-3 font-mono text-xs text-text-muted">{v.id}</td>
                    <td className="truncate py-3 pr-3">{v.driver}</td>
                    <td className="truncate py-3 pr-3 text-text-muted">{v.route}</td>
                    <td className="truncate py-3 pr-3 text-text-muted">{v.eta}</td>
                    <td className="py-3">
                      <Badge tone={v.status} pulse={v.status === "moving"} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* AI Alerts */}
        <Card title="AI Alerts">
          <div className="space-y-3">
            {aiAlerts.map((a) => (
              <div key={a.id} className="flex items-start gap-3 rounded-md border border-border bg-surface-2 p-3">
                <Badge tone={a.level} />
                <p className="text-sm text-text-muted">{a.text}</p>
              </div>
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
                  {activeModal === "vehicles" && "Active Fleet Details"}
                  {activeModal === "shipments" && "Active Cargo Shipments"}
                  {activeModal === "delayed" && "Delayed Shipments Report"}
                  {activeModal === "empty" && "Empty Trips & Idle Vehicles"}
                  {activeModal === "savings" && "AI Cost Optimization Savings"}
                </h3>
                <p className="text-xs text-text-faint font-mono mt-0.5">
                  SYSTEM TELEMETRY DATA · REALTIME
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
                        <th className="pb-2 font-medium">Current Route</th>
                        <th className="pb-2 font-medium">Load %</th>
                        <th className="pb-2 font-medium">ETA</th>
                        <th className="pb-2 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredVehicles.map((v) => (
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
                        <th className="pb-2 font-medium">Assigned Vehicle</th>
                        <th className="pb-2 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredShipments.map((s) => (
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
                  {filteredShipments.filter(s => s.status === "delayed").length === 0 ? (
                    <p className="text-center text-text-faint py-6 text-xs font-mono">No delayed shipments registered in database</p>
                  ) : (
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-border font-mono text-[10px] uppercase text-text-faint">
                          <th className="pb-2 font-medium">Manifest ID</th>
                          <th className="pb-2 font-medium">Route Segment</th>
                          <th className="pb-2 font-medium">Cargo Weight</th>
                          <th className="pb-2 font-medium">Priority</th>
                          <th className="pb-2 font-medium">Deadline</th>
                          <th className="pb-2 font-medium">Assigned Vehicle</th>
                          <th className="pb-2 font-medium">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredShipments.filter(s => s.status === "delayed").map((s) => (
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

              {activeModal === "empty" && (
                <div className="overflow-x-auto">
                  {filteredVehicles.filter(v => v.status === "idle" || v.load === 0).length === 0 ? (
                    <p className="text-center text-text-faint py-6 text-xs font-mono">All active vehicles are running loaded</p>
                  ) : (
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-border font-mono text-[10px] uppercase text-text-faint">
                          <th className="pb-2 font-medium">Vehicle ID</th>
                          <th className="pb-2 font-medium">Driver</th>
                          <th className="pb-2 font-medium">Last Location / Depot</th>
                          <th className="pb-2 font-medium">Load %</th>
                          <th className="pb-2 font-medium">Current Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredVehicles.filter(v => v.status === "idle" || v.load === 0).map((v) => (
                          <tr key={v.id} className="border-b border-border/40 py-2.5 text-text-muted hover:bg-surface-2/40">
                            <td className="py-2.5 font-mono text-xs text-text">{v.id}</td>
                            <td className="py-2.5">{v.driver}</td>
                            <td className="py-2.5">{v.route}</td>
                            <td className="py-2.5 font-mono text-danger font-semibold">{v.load}%</td>
                            <td className="py-2.5"><Badge tone={v.status} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}

              {activeModal === "savings" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="rounded-lg border border-border bg-surface-2 p-4 text-center">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-text-faint">Consolidated Shipments</div>
                      <div className="text-xl font-bold text-success mt-1">12 Shipments</div>
                      <div className="text-[10px] text-text-faint mt-1">Merged into single routes</div>
                    </div>
                    <div className="rounded-lg border border-border bg-surface-2 p-4 text-center">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-text-faint">Fuel Savings Equivalent</div>
                      <div className="text-xl font-bold text-success mt-1">1,420 Liters</div>
                      <div className="text-[10px] text-text-faint mt-1">Reduced empty trip routing</div>
                    </div>
                    <div className="rounded-lg border border-border bg-surface-2 p-4 text-center">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-text-faint">Total Runs Optimized</div>
                      <div className="text-xl font-bold text-success mt-1">42 Trips</div>
                      <div className="text-[10px] text-text-faint mt-1">AI-calculated routing paths</div>
                    </div>
                  </div>

                  <div className="rounded-lg border border-border bg-surface-2 p-5">
                    <h4 className="font-display text-sm font-bold uppercase tracking-wide text-text mb-3">AI Co-Allocation Log</h4>
                    <div className="space-y-3 text-xs text-text-muted">
                      <div className="flex justify-between border-b border-border/40 pb-2">
                        <span>Route Segment Vadodara-Pune Consolidation Opportunity</span>
                        <span className="text-success font-semibold">-₹4,500</span>
                      </div>
                      <div className="flex justify-between border-b border-border/40 pb-2">
                        <span>Reallocated SH-4472 cargo space to T-101</span>
                        <span className="text-success font-semibold">-₹2,800</span>
                      </div>
                      <div className="flex justify-between border-b border-border/40 pb-2">
                        <span>Bypassed high congestion tollway segment (NH48)</span>
                        <span className="text-success font-semibold">-₹5,140</span>
                      </div>
                    </div>
                  </div>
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
