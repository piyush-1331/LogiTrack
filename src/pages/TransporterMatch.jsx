import { useState, useEffect } from "react";
import { Sparkles, Route, IndianRupee, Clock, Award, CheckCircle2, ChevronRight } from "lucide-react";
import Card from "../components/Card";
import StatCard from "../components/StatCard";
import { matchTransporters, getShipments } from "../api/client";

export default function TransporterMatch() {
  const [source, setSource] = useState("Ahmedabad");
  const [destination, setDestination] = useState("Mumbai");
  const [matches, setMatches] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [selectedBid, setSelectedBid] = useState(null);
  const [selectedShipment, setSelectedShipment] = useState("");
  const [toast, setToast] = useState(null);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    getShipments().then(data => {
      // Find unassigned shipments
      setShipments(data.filter(s => s.status === "unassigned" || s.vehicle === "Unassigned"));
    });
    handleSearch();
  }, []);

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    setSearching(true);
    try {
      const data = await matchTransporters(source, destination);
      setMatches(data);
    } catch (err) {
      console.error(err);
    } finally {
      setSearching(false);
    }
  };

  const handleConfirmDispatch = (bid) => {
    setSelectedBid(bid);
    if (shipments.length > 0) {
      setSelectedShipment(shipments[0].id);
    }
  };

  const executeDispatch = () => {
    setToast(`Shipment ${selectedShipment} allocated to ${selectedBid.transporter} at ₹${selectedBid.bid.rate.toLocaleString()}`);
    setSelectedBid(null);
    // Reload unassigned shipments
    setShipments(prev => prev.filter(s => s.id !== selectedShipment));
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-accent-dim text-accent">
          <Sparkles size={20} />
        </div>
        <div>
          <h2 className="font-display text-lg font-bold uppercase tracking-wide text-text">Smart Transporter Match</h2>
          <p className="text-sm text-text-muted">AI corridor matching engine. Evaluate freight bids, carrier reliability, and dispatch instantly.</p>
        </div>
      </div>

      {/* Matching Form */}
      <Card title="Corridor Bid Request">
        <form onSubmit={handleSearch} className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-text-muted">Origin City</label>
            <input
              type="text"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className="rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm text-text placeholder:text-text-faint focus:border-accent focus:outline-none"
              required
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-text-muted">Destination City</label>
            <input
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm text-text placeholder:text-text-faint focus:border-accent focus:outline-none"
              required
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-bold text-ink transition hover:brightness-110 cursor-pointer shadow-glow"
            >
              <Sparkles size={16} />
              {searching ? "Matching..." : "Evaluate Bids"}
            </button>
          </div>
        </form>
      </Card>

      {/* Match results list */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <h3 className="font-display text-base font-bold uppercase tracking-wide text-text">
            Available Carrier Bids ({matches.length})
          </h3>
          
          {matches.length === 0 ? (
            <div className="rounded-lg border border-border bg-surface p-12 text-center">
              <Route size={32} className="mx-auto text-text-faint mb-2" />
              <p className="font-mono text-xs text-text-faint uppercase">No active bids registered on this corridor</p>
            </div>
          ) : (
            <div className="space-y-3">
              {matches.map((m, idx) => (
                <div 
                  key={idx} 
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg border border-border bg-surface-2 hover:border-accent/40 transition-colors`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-text">{m.transporter}</span>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase ${
                        m.tier === "Gold" 
                          ? "bg-success text-ink" 
                          : m.tier === "Silver" 
                            ? "bg-accent text-ink" 
                            : "bg-surface-3 text-text-muted"
                      }`}>
                        {m.tier}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-xs text-text-muted">
                      <div>📦 <b>Vehicle:</b> {m.bid.vehicleType}</div>
                      <div>⏱️ <b>Transit Time:</b> {m.bid.eta}</div>
                      <div>🟢 <b>On-Time Delivery:</b> {m.onTimeDelivery}%</div>
                      <div>📊 <b>Successful Trips:</b> {m.successfulTrips}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 sm:flex-col sm:items-end justify-between shrink-0">
                    <div className="space-y-0.5">
                      <div className="text-xl font-display font-bold text-success">
                        ₹{m.bid.rate.toLocaleString("en-IN")}
                      </div>
                      <div className="text-[10px] font-mono text-text-faint text-right">ALL-IN FREIGHT RATE</div>
                    </div>

                    <button
                      onClick={() => handleConfirmDispatch(m)}
                      className="flex h-8 items-center gap-1 rounded bg-accent px-4 text-xs font-bold text-ink hover:brightness-110 cursor-pointer shadow-glow uppercase tracking-wider"
                    >
                      <span>Dispatch</span>
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Unassigned Shipments Queue */}
        <Card title="Unassigned Cargo Queue">
          <div className="space-y-3">
            <p className="text-xs text-text-muted leading-relaxed">
              Allocate open transporter bids against these pending shipments awaiting load placement.
            </p>

            {shipments.length === 0 ? (
              <div className="text-center py-6 border border-border/50 rounded bg-surface-2/20 text-xs text-text-faint">
                All shipments currently dispatched.
              </div>
            ) : (
              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                {shipments.map(s => (
                  <div key={s.id} className="p-3 rounded-lg border border-border/60 bg-surface-2/50 text-xs space-y-1">
                    <div className="flex items-center justify-between font-mono">
                      <span className="font-bold text-text-muted">{s.id}</span>
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-warning-dim text-warning border border-warning/10 font-bold uppercase">{s.priority}</span>
                    </div>
                    <div className="font-medium">{s.source} → {s.destination}</div>
                    <div className="text-text-faint text-[10px]">Weight: {s.weight} · Deadline: {s.deadline}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Booking Confirmation Dialog Modal */}
      {selectedBid && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-panel space-y-5 animate-rise-in">
            <div>
              <h3 className="font-display text-lg font-bold uppercase tracking-wide text-text">Confirm Dispatch Booking</h3>
              <p className="text-xs text-text-faint font-mono mt-0.5">DISPATCH ASSIGNMENT ENGINE</p>
            </div>

            <div className="space-y-3 text-sm text-text-muted">
              <div className="flex justify-between border-b border-border/40 pb-2">
                <span>Selected Transporter:</span>
                <span className="font-bold text-text">{selectedBid.transporter}</span>
              </div>
              <div className="flex justify-between border-b border-border/40 pb-2">
                <span>Freight Bill Rate:</span>
                <span className="font-bold text-success">₹{selectedBid.bid.rate.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between border-b border-border/40 pb-2">
                <span>Transit Route:</span>
                <span className="font-bold text-text">{selectedBid.bid.corridor}</span>
              </div>
              
              <div className="flex flex-col gap-1.5 pt-2">
                <label className="text-xs font-semibold text-text-muted">Select Shipment Cargo to Dispatch</label>
                {shipments.length === 0 ? (
                  <div className="text-xs text-danger">No unassigned shipments available to book. Please add one in Shipment Center.</div>
                ) : (
                  <select
                    value={selectedShipment}
                    onChange={(e) => setSelectedShipment(e.target.value)}
                    className="w-full rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm text-text focus:border-accent focus:outline-none"
                  >
                    {shipments.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.id} ({s.source} → {s.destination}, {s.weight})
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setSelectedBid(null)}
                className="rounded-lg border border-border bg-surface px-4 py-2 text-xs font-semibold text-text hover:bg-surface-3 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={executeDispatch}
                disabled={shipments.length === 0}
                className="rounded-lg bg-accent px-4 py-2 text-xs font-bold text-ink hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-glow"
              >
                Confirm Dispatch
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="animate-rise-in fixed bottom-5 right-5 z-[9999] flex items-center gap-2 rounded-md border border-success/30 bg-surface-2 px-4 py-3 text-sm text-success shadow-panel">
          <CheckCircle2 size={16} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
