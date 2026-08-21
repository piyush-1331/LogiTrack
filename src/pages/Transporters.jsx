import { useEffect, useState } from "react";
import { Award, ShieldCheck, CheckCircle2, AwardIcon, TrendingUp, Sparkles, MapPin } from "lucide-react";
import Card from "../components/Card";
import StatCard from "../components/StatCard";
import { getTransporters } from "../api/client";

export default function Transporters() {
  const [transporters, setTransporters] = useState([]);

  useEffect(() => {
    getTransporters().then(setTransporters);
  }, []);

  const getScoreColor = (score) => {
    if (score >= 95) return "text-success border-success/30 bg-success-dim";
    if (score >= 88) return "text-accent border-accent/30 bg-accent-dim";
    return "text-warning border-warning/30 bg-warning-dim";
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-accent-dim text-accent">
          <Award size={20} />
        </div>
        <div>
          <h2 className="font-display text-lg font-bold uppercase tracking-wide text-text">Transporter Scorecards & Reliability</h2>
          <p className="text-sm text-text-muted">Track transporter tiers, fleet sizes, and live SLA compliance scores for on-time arrivals and documentation.</p>
        </div>
      </div>

      {/* Grid of scorecards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {transporters.map((t) => (
          <Card 
            key={t.name}
            title={t.name}
            eyebrow={`FLEET SIZE: ${t.fleetSize} TRUCKS · SUCCESSFUL TRIPS: ${t.successfulTrips}`}
            action={
              <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase border ${
                t.tier === "Gold" 
                  ? "border-success/30 bg-success-dim text-success" 
                  : t.tier === "Silver" 
                    ? "border-accent/30 bg-accent-dim text-accent" 
                    : "border-border bg-surface-2 text-text-muted"
              }`}>
                {t.tier} Tier Partner
              </span>
            }
          >
            <div className="space-y-5 text-xs text-text-muted mt-2">
              {/* SLA Performance metrics */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className={`p-3 rounded-lg border text-center ${getScoreColor(t.onTimeDelivery)}`}>
                  <div className="text-[10px] font-mono uppercase text-text-faint font-semibold">On-Time %</div>
                  <div className="text-lg font-display font-bold text-text mt-1">{t.onTimeDelivery}%</div>
                </div>
                <div className={`p-3 rounded-lg border text-center ${getScoreColor(t.podCompliance)}`}>
                  <div className="text-[10px] font-mono uppercase text-text-faint font-semibold">POD Comp %</div>
                  <div className="text-lg font-display font-bold text-text mt-1">{t.podCompliance}%</div>
                </div>
                <div className={`p-3 rounded-lg border text-center ${getScoreColor(t.tripAcceptance)}`}>
                  <div className="text-[10px] font-mono uppercase text-text-faint font-semibold">Acceptance %</div>
                  <div className="text-lg font-display font-bold text-text mt-1">{t.tripAcceptance}%</div>
                </div>
              </div>

              {/* Corridor bids list */}
              <div className="space-y-2">
                <h4 className="font-mono text-[10px] uppercase font-bold text-text-faint flex items-center gap-1">
                  <Sparkles size={11} className="text-accent" />
                  <span>Available Corridor Freight Bids</span>
                </h4>
                <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                  {t.bids.map((bid, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-surface-2/70 p-2.5 rounded border border-border/40">
                      <div className="flex items-center gap-1.5">
                        <MapPin size={12} className="text-text-faint" />
                        <div>
                          <div className="font-semibold text-text">{bid.corridor}</div>
                          <div className="text-[9px] text-text-faint font-mono">{bid.vehicleType} · ETA {bid.eta}</div>
                        </div>
                      </div>
                      <span className="font-mono text-xs text-success font-bold">₹{bid.rate.toLocaleString("en-IN")}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
