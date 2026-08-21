import { useEffect, useState } from "react";
import { GitBranch, Play, Truck, AlertOctagon } from "lucide-react";
import Card from "../components/Card";
import { getVehicles, runSimulatorApi } from "../api/client";
import { vehicles as fallbackVehicles } from "../data/dummyData";

const DISRUPTIONS = [
  { id: "breakdown", label: "Truck breakdown" },
  { id: "blockage", label: "Route blockage" },
  { id: "weather", label: "Severe weather delay" },
];

export default function Simulator() {
  const [vehicles, setVehicles] = useState(fallbackVehicles);
  const [disruption, setDisruption] = useState(DISRUPTIONS[0].id);
  const [truck, setTruck] = useState(fallbackVehicles[1]?.id || "T-102");
  const [result, setResult] = useState(null);

  useEffect(() => {
    getVehicles().then((data) => {
      if (data && data.length > 0) {
        setVehicles(data);
        setTruck(data[1]?.id || data[0]?.id);
      }
    });
  }, []);

  const runSimulation = async () => {
    const data = await runSimulatorApi({ disruption, truck });
    setResult(data);
  };


  return (
    <div className="space-y-6">
      <Card>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-warning-dim text-warning">
            <GitBranch size={20} />
          </div>
          <div>
            <h2 className="font-display text-base font-bold uppercase tracking-wide">What-If Simulator</h2>
            <p className="text-sm text-text-muted">Model a disruption and see how the AI reallocates your fleet in real time.</p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-text-muted">Disruption type</label>
            <select
              value={disruption}
              onChange={(e) => setDisruption(e.target.value)}
              className="rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm text-text focus:border-accent focus:outline-none"
            >
              {DISRUPTIONS.map((d) => (
                <option key={d.id} value={d.id}>{d.label}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-text-muted">Affected vehicle</label>
            <select
              value={truck}
              onChange={(e) => setTruck(e.target.value)}
              className="rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm text-text focus:border-accent focus:outline-none"
            >
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>{v.id} — {v.driver}</option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={runSimulation}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-warning px-4 py-2.5 text-sm font-bold text-ink transition hover:brightness-110"
            >
              <Play size={16} /> Simulate
            </button>
          </div>
        </div>
      </Card>

      {result && (
        <div className="animate-rise-in space-y-4">
          <div>
            <div className="hazard-stripe h-1.5 rounded-t-lg" />
            <div className="flex items-center gap-3 rounded-b-lg border border-t-0 border-danger/40 bg-danger-dim p-4">
              <AlertOctagon size={20} className="shrink-0 text-danger" />
              <p className="text-sm text-text">
                <span className="font-semibold">{result.affected} shipments affected.</span>{" "}
                AI has reallocated vehicles and recalculated routes below.
              </p>
            </div>
          </div>

          <Card title="Reallocations">
            <div className="space-y-3">
              {result.reallocations.map((r) => (
                <div key={r.shipment} className="flex flex-wrap items-center gap-3 rounded-md border border-border bg-surface-2 p-3 text-sm">
                  <span className="font-mono text-xs text-text-muted">{r.shipment}</span>
                  <span className="flex items-center gap-1.5 text-text-muted">
                    <Truck size={14} /> {r.from} → <span className="font-medium text-accent">{r.to}</span>
                  </span>
                  <span className="text-xs text-text-faint">{r.note}</span>
                </div>
              ))}
            </div>
          </Card>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Card>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wide text-text-faint">New route</p>
              <p className="mt-2 text-sm text-text">{result.newRoute}</p>
            </Card>
            <Card>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wide text-text-faint">New ETA</p>
              <p className="mt-2 font-display text-lg font-bold text-warning">{result.newEta}</p>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
