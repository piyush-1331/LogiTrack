import { useEffect, useState } from "react";
import { Check, Shield, UserCheck, UserX, AlertCircle, Phone, Mail, Award, Clock } from "lucide-react";
import Card from "../components/Card";
import { getLogisticsList, approveLogistic } from "../api/client";

export default function AdminLogisticsList() {
  const [logistics, setLogistics] = useState([]);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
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

  const pendingList = logistics.filter(l => l.status === "pending");
  const approvedList = logistics.filter(l => l.status === "approved");

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="rounded-xl border border-border bg-surface shadow-panel p-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 bottom-0 w-[4px] bg-accent" />
        <h2 className="font-display text-xl font-bold uppercase tracking-wide text-text mb-1">
          Logistics Providers Directory
        </h2>
        <p className="text-sm text-text-muted">
          Inspect, audit, and approve registered regional carrier networks and logistics partners.
        </p>
      </div>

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

      {/* Pending Approvals */}
      <Card title={`Pending Registrations (${pendingList.length})`} accent={true}>
        {pendingList.length === 0 ? (
          <p className="text-xs text-text-faint text-center py-6">No carriers awaiting admin authorization.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingList.map(l => (
              <div key={l._id} className="flex flex-col justify-between gap-4 rounded-lg border border-border bg-surface-2 p-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded bg-warning-dim/20 text-warning text-[9px] font-mono font-bold uppercase">
                      Pending Approval
                    </span>
                    <span className="text-[10px] font-mono text-text-faint">ID: {l._id?.slice(-6)}</span>
                  </div>
                  <h4 className="text-sm font-bold text-text">{l.name}</h4>
                  <div className="text-xs text-text-muted space-y-1">
                    <div className="flex items-center gap-1.5"><Mail size={12} className="text-text-faint" /> {l.email}</div>
                    <div className="flex items-center gap-1.5"><Phone size={12} className="text-text-faint" /> +91 98765 43210</div>
                  </div>
                </div>
                <button
                  onClick={() => handleApprove(l._id, l.name)}
                  className="w-full flex h-8 items-center justify-center gap-1.5 rounded bg-accent text-xs font-bold text-ink uppercase tracking-wider transition hover:brightness-110 cursor-pointer shadow-glow"
                >
                  <UserCheck size={14} />
                  <span>Accept Partner</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Approved Carriers List */}
      <Card title={`Approved Carriers & Partners (${approvedList.length})`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs table-fixed min-w-[600px]">
            <colgroup>
              <col className="w-[30%]" />
              <col className="w-[30%]" />
              <col className="w-[20%]" />
              <col className="w-[20%]" />
            </colgroup>
            <thead>
              <tr className="border-b border-border font-mono text-[9.5px] uppercase tracking-wider text-text-faint">
                <th className="pb-3 font-medium">Provider Name</th>
                <th className="pb-3 font-medium">Corporate Email</th>
                <th className="pb-3 font-medium">Active Fleet Size</th>
                <th className="pb-3 font-medium">Verification Status</th>
              </tr>
            </thead>
            <tbody>
              {approvedList.map(l => (
                <tr key={l._id} className="border-b border-border/30 last:border-0 hover:bg-surface-2/40 text-text">
                  <td className="py-3 font-bold truncate pr-3">{l.name}</td>
                  <td className="py-3 text-text-muted truncate pr-3 font-mono">{l.email}</td>
                  <td className="py-3 font-mono font-semibold">
                    <div className="flex items-center gap-1.5 text-text-muted">
                      <Award size={13} className="text-success" />
                      <span>3 Active Vehicles Assigned</span>
                    </div>
                  </td>
                  <td className="py-3">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-success-dim/15 text-success font-semibold text-[10px] border border-success/20">
                      <Shield size={10} />
                      <span>Active Provider</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
