import { useEffect, useState } from "react";
import { Users, FileText, CheckCircle, IndianRupee, Truck, Calendar } from "lucide-react";
import Card from "../components/Card";
import StatCard from "../components/StatCard";
import { getCustomers } from "../api/client";

export default function Customers() {
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    getCustomers().then(setCustomers);
  }, []);

  // Calculations
  const totalCustomers = customers.length;
  const activeShipmentsTotal = customers.reduce((sum, c) => sum + c.activeShipments, 0);
  const totalRevenue = customers.reduce((sum, c) => sum + c.lifetimeSpend, 0);

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-accent-dim text-accent">
          <Users size={20} />
        </div>
        <div>
          <h2 className="font-display text-lg font-bold uppercase tracking-wide text-text">Enterprise Customer Logistics Profiles</h2>
          <p className="text-sm text-text-muted">Track shipper profiles, operating constraints, trailer preferences, loading slots, and required documentation.</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          icon={Users}
          label="Enterprise Shippers Registered"
          value={totalCustomers}
          accent="text-accent"
        />
        <StatCard
          icon={Truck}
          label="Active Shared Shipments"
          value={activeShipmentsTotal}
          accent="text-success"
        />
        <StatCard
          icon={IndianRupee}
          label="Cumulative Account Spends"
          value={`₹${(totalRevenue / 100000).toFixed(1)}L`}
          accent="text-warning"
        />
      </div>

      {/* Customer Directory Dossier Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {customers.map((c) => (
          <Card 
            key={c.customerName} 
            title={c.customerName}
            eyebrow={`LIFETIME SPEND: ₹${(c.lifetimeSpend / 100000).toFixed(1)}L`}
            action={
              <span className="px-2 py-0.5 rounded text-[10px] font-bold border border-success/20 bg-success-dim text-success font-mono">
                {c.activeShipments} Active Shipments
              </span>
            }
          >
            <div className="space-y-4 text-xs text-text-muted mt-2">
              <div className="grid grid-cols-2 gap-3 bg-surface-2 p-3.5 rounded-lg border border-border/40">
                <div>
                  <span className="text-[10px] font-mono uppercase text-text-faint block">Preferred Trailer Body</span>
                  <span className="font-semibold text-text mt-0.5 block">{c.bodyTypePreference}</span>
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase text-text-faint block">Average Load Weight</span>
                  <span className="font-semibold text-text mt-0.5 block">{c.avgLoadSize}</span>
                </div>
                <div className="mt-2">
                  <span className="text-[10px] font-mono uppercase text-text-faint block">Net Payment Terms</span>
                  <span className="font-semibold text-text mt-0.5 block">{c.paymentTerms}</span>
                </div>
                <div className="mt-2">
                  <span className="text-[10px] font-mono uppercase text-text-faint block">Loading Slot Time</span>
                  <span className="font-semibold text-text mt-0.5 block">{c.loadingSlot}</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-[10px] font-mono uppercase text-text-faint flex items-center gap-1">
                  <FileText size={10} />
                  <span>Mandatory Custom Invoicing Docs</span>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {c.requiredDocs.map((doc, idx) => (
                    <span 
                      key={idx} 
                      className="px-2 py-0.5 rounded text-[10px] font-medium bg-surface-3 border border-border/80 text-text-muted"
                    >
                      {doc}
                    </span>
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
