import { useEffect, useState } from "react";
import { Gauge } from "lucide-react";
import Badge from "../components/Badge";
import Card from "../components/Card";
import LiveMap from "../components/LiveMap";
import { getVehicles } from "../api/client";
import { vehicles as fallbackVehicles } from "../data/dummyData";

function loadTone(load) {
  if (load >= 90) return { bar: "bg-danger", text: "text-danger", stripe: true };
  if (load >= 70) return { bar: "bg-warning", text: "text-warning", stripe: false };
  return { bar: "bg-success", text: "text-success", stripe: false };
}

export default function Vehicles() {
  const [vehicles, setVehicles] = useState(fallbackVehicles);
  const [selected, setSelected] = useState(fallbackVehicles[0]);

  useEffect(() => {
    getVehicles().then((data) => {
      if (data && data.length > 0) {
        setVehicles(data);
        setSelected(data[0]);
      }
    });
  }, []);

  const tone = loadTone(selected?.load || 0);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-3 lg:col-span-1">
        {vehicles.map((v) => (
          <button
            key={v.id}
            onClick={() => setSelected(v)}
            className={`w-full rounded-lg border p-4 text-left transition-colors ${
              selected?.id === v.id
                ? "border-accent bg-surface-2"
                : "border-border bg-surface hover:bg-surface-2"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-text-muted">{v.id}</span>
              <Badge tone={v.status} pulse={v.status === "moving"} />
            </div>
            <p className="mt-2 text-sm font-medium">{v.driver}</p>
            <p className="text-xs text-text-faint">{v.route}</p>
          </button>
        ))}
      </div>

      <div className="space-y-4 lg:col-span-2">
        <LiveMap vehicles={vehicles} selectedVehicle={selected} height="320px" />

        <Card title={`${selected.id} — ${selected.driver}`} action={<Badge tone={selected.status} pulse={selected.status === "moving"} />}>
          <div className="route-divider mb-4" />

          <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
            <Detail label="Route" value={selected.route} />
            <Detail label="ETA" value={selected.eta} />
            <Detail label="Load" value={`${selected.load}%`} />
          </dl>

          <div className="mt-5">
            <div className="mb-1.5 flex items-center justify-between text-xs text-text-muted">
              <span className="flex items-center gap-2">
                <Gauge size={14} /> Load capacity
              </span>
              {tone.stripe && (
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wide text-danger">Overloaded</span>
              )}
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-3">
              <div
                className={`h-full rounded-full transition-all ${tone.stripe ? "hazard-stripe" : tone.bar}`}
                style={{ width: `${selected.load}%` }}
              />
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div>
      <dt className="text-xs text-text-faint">{label}</dt>
      <dd className="mt-1 font-medium text-text">{value}</dd>
    </div>
  );
}
