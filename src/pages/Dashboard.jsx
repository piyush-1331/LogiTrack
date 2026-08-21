import { useEffect, useState } from "react";
import { Truck, Package, AlertTriangle, RotateCcw, IndianRupee } from "lucide-react";
import StatCard from "../components/StatCard";
import Badge from "../components/Badge";
import Card from "../components/Card";
import LiveMap from "../components/LiveMap";
import { getStats, getAlerts, getVehicles } from "../api/client";
import { stats as fallbackStats, aiAlerts as fallbackAlerts, vehicles as fallbackVehicles } from "../data/dummyData";

export default function Dashboard() {
  const [stats, setStats] = useState(fallbackStats);
  const [aiAlerts, setAiAlerts] = useState(fallbackAlerts);
  const [vehicles, setVehicles] = useState(fallbackVehicles);

  useEffect(() => {
    getStats().then(setStats);
    getAlerts().then(setAiAlerts);
    getVehicles().then(setVehicles);
  }, []);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatCard icon={Truck} label="Active Vehicles" value={stats.activeVehicles} accent="text-accent" />
        <StatCard icon={Package} label="Active Shipments" value={stats.activeShipments} accent="text-accent" />
        <StatCard icon={AlertTriangle} label="Delayed Shipments" value={stats.delayedShipments} accent="text-warning" />
        <StatCard icon={RotateCcw} label="Empty Trips" value={stats.emptyTrips} accent="text-danger" />
        <StatCard
          icon={IndianRupee}
          label="Est. Cost Savings"
          value={`₹${(stats.costSavings / 1000).toFixed(0)}k`}
          accent="text-success"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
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
          <LiveMap vehicles={vehicles} height="360px" />
        </Card>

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

      <Card title="Fleet Snapshot" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] table-fixed text-left text-sm">
            <colgroup>
              <col className="w-[16%]" />
              <col className="w-[22%]" />
              <col className="w-[28%]" />
              <col className="w-[16%]" />
              <col className="w-[18%]" />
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
              {vehicles.map((v) => (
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
