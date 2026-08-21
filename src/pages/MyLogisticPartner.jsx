import { useEffect, useState } from "react";
import { Shield, Truck, Clock, AlertTriangle, Users, Mail, Phone, Calendar, CheckCircle, Award } from "lucide-react";
import Card from "../components/Card";
import StatCard from "../components/StatCard";
import Badge from "../components/Badge";
import { getVehicles, getShipments, getUsersList, getLogisticsList } from "../api/client";

export default function MyLogisticPartner() {
  const [currentUser, setCurrentUser] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [sisterClients, setSisterClients] = useState([]);
  const [allProviders, setAllProviders] = useState([]);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      const parsedUser = JSON.parse(stored);
      setCurrentUser(parsedUser);
      
      // Fetch sister clients sharing the same provider
      if (parsedUser.logisticProvider) {
        getUsersList(parsedUser.logisticProvider)
          .then(list => setSisterClients(list.filter(u => u.status === "approved" && u._id !== parsedUser.id && u._id !== parsedUser._id)))
          .catch(err => console.error(err));
      }
    }

    getVehicles().then(setVehicles);
    getShipments().then(setShipments);
    getLogisticsList().then(setAllProviders);
  }, []);

  // Filter only vehicles assigned to this user's routes/shipments
  // For demo, we assign T-101, T-102, T-103 to the client
  const myVehicles = vehicles.filter(v => ["T-101", "T-102", "T-103"].includes(v.id));
  const activeTripsCount = myVehicles.filter(v => v.status === "moving").length;
  const delayedTripsCount = myVehicles.filter(v => v.status === "delayed").length;

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="rounded-xl border border-border bg-surface shadow-panel p-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 bottom-0 w-[4px] bg-accent" />
        <h2 className="font-display text-xl font-bold uppercase tracking-wide text-text mb-1">
          Logistics Partners Directory
        </h2>
        <p className="text-sm text-text-muted">
          Review transit metrics, contract slot compliance, and view other approved users under your provider.
        </p>
      </div>

      {/* Partner dossier summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Dossier Card */}
        <Card title="Provider Details" eyebrow="Assigned Partner Contact">
          <div className="space-y-4 text-xs">
            <div>
              <div className="text-[10px] uppercase font-mono text-text-faint">Logistics Firm</div>
              <div className="text-sm font-bold text-text">Primary Logistic Partner (Demo)</div>
            </div>
            <div>
              <div className="text-[10px] uppercase font-mono text-text-faint">Support Desk</div>
              <div className="text-text font-semibold flex items-center gap-1.5 mt-1">
                <Mail size={12} className="text-accent" />
                <span>ops-support@logitwin.com</span>
              </div>
              <div className="text-text font-semibold flex items-center gap-1.5 mt-1">
                <Phone size={12} className="text-accent" />
                <span>+91 1800-419-8800</span>
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase font-mono text-text-faint">Account Status</div>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-success-dim/15 text-success font-semibold text-[10px] border border-success/20 mt-1">
                <CheckCircle size={10} />
                <span>Approved & Active</span>
              </span>
            </div>
          </div>
        </Card>

        {/* Stats summary */}
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard icon={Truck} label="Assigned Vehicles" value={myVehicles.length} accent="text-accent" />
          <StatCard icon={Calendar} label="Active Trips" value={activeTripsCount} accent="text-success" />
          <StatCard icon={AlertTriangle} label="Delayed Trucks" value={delayedTripsCount} accent="text-danger" />
        </div>
      </div>

      {/* Other Approved Clients & Available Logistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Sister Clients */}
        <Card title={`Other Approved Users under Provider (${sisterClients.length})`} eyebrow="Associated Client Network">
          {sisterClients.length === 0 ? (
            <p className="text-xs text-text-faint text-center py-6">No other approved clients registered under this partner.</p>
          ) : (
            <div className="space-y-2">
              {sisterClients.map(u => (
                <div key={u._id} className="flex items-center justify-between rounded-lg border border-border bg-surface-2 p-3 text-xs text-text">
                  <div className="font-semibold">{u.name}</div>
                  <div className="text-text-muted font-mono">{u.email}</div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* All Logistics Partners */}
        <Card title={`All Available Logistics Providers (${allProviders.length})`} eyebrow="System Directory">
          <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
            {allProviders.map(p => (
              <div key={p._id} className="flex items-center justify-between rounded-lg border border-border bg-surface-2 p-3 text-xs text-text">
                <div>
                  <div className="font-semibold">{p.name}</div>
                  <div className="text-[10px] text-text-faint font-mono">{p.email}</div>
                </div>
                <span className={`px-2 py-0.5 rounded text-[9px] font-bold border uppercase ${
                  p._id === currentUser?.logisticProvider
                    ? "border-accent bg-accent-dim/10 text-accent font-bold"
                    : "border-border bg-surface-3 text-text-faint"
                }`}>
                  {p._id === currentUser?.logisticProvider ? "My Partner" : p.status}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Fleet status table */}
      <Card title="Assigned Fleet Tracking" eyebrow="Transit Telemetry Snapshot">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[500px] table-fixed text-left text-sm">
            <colgroup>
              <col className="w-[20%]" />
              <col className="w-[30%]" />
              <col className="w-[20%]" />
              <col className="w-[15%]" />
              <col className="w-[15%]" />
            </colgroup>
            <thead>
              <tr className="border-b border-border font-mono text-[10.5px] uppercase tracking-wide text-text-faint">
                <th className="pb-3 font-medium">Vehicle ID</th>
                <th className="pb-3 font-medium">Driver</th>
                <th className="pb-3 font-medium">Route Segment</th>
                <th className="pb-3 font-medium">ETA</th>
                <th className="pb-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {myVehicles.map(v => (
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
    </div>
  );
}
