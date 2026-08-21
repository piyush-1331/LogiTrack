import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Package, Truck, LayoutDashboard, Sparkles, GitBranch, BarChart3, CornerDownLeft } from "lucide-react";
import { shipments, vehicles } from "../data/dummyData";

const PAGES = [
  { label: "Dashboard", to: "/", icon: LayoutDashboard },
  { label: "Shipments", to: "/shipments", icon: Package },
  { label: "Vehicles & Map", to: "/vehicles", icon: Truck },
  { label: "AI Optimizer", to: "/optimizer", icon: Sparkles },
  { label: "What-If Simulator", to: "/simulator", icon: GitBranch },
  { label: "Analytics", to: "/analytics", icon: BarChart3 },
];

export default function CommandPalette({ open, onClose }) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();

    const pages = PAGES.filter((p) => !q || p.label.toLowerCase().includes(q)).map((p) => ({
      type: "Page",
      icon: p.icon,
      label: p.label,
      sub: "Go to page",
      onSelect: () => navigate(p.to),
    }));

    const shipmentMatches = !q
      ? []
      : shipments
          .filter(
            (s) =>
              s.id.toLowerCase().includes(q) ||
              s.source.toLowerCase().includes(q) ||
              s.destination.toLowerCase().includes(q)
          )
          .map((s) => ({
            type: "Shipment",
            icon: Package,
            label: `${s.id} — ${s.source} → ${s.destination}`,
            sub: `${s.status} · ${s.priority} priority`,
            onSelect: () => navigate("/shipments"),
          }));

    const vehicleMatches = !q
      ? []
      : vehicles
          .filter((v) => v.id.toLowerCase().includes(q) || v.driver.toLowerCase().includes(q))
          .map((v) => ({
            type: "Vehicle",
            icon: Truck,
            label: `${v.id} — ${v.driver}`,
            sub: `${v.status} · ${v.route}`,
            onSelect: () => navigate("/vehicles"),
          }));

    return [...shipmentMatches, ...vehicleMatches, ...pages].slice(0, 8);
  }, [query, navigate]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, results.length - 1));
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, 0));
      }
      if (e.key === "Enter" && results[activeIndex]) {
        results[activeIndex].onSelect();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, results, activeIndex, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-start justify-center bg-black/60 pt-24 animate-fade-in" onClick={onClose}>
      <div
        className="animate-rise-in w-full max-w-lg rounded-lg border border-border bg-surface shadow-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-border px-4 py-3">
          <Search size={18} className="text-text-faint" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search shipments, vehicles, or jump to a page…"
            className="w-full bg-transparent text-sm text-text placeholder:text-text-faint focus:outline-none"
          />
          <kbd className="rounded border border-border bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-text-faint">Esc</kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-text-faint">No matches for "{query}"</p>
          ) : (
            results.map((r, i) => (
              <button
                key={`${r.type}-${r.label}`}
                onClick={() => {
                  r.onSelect();
                  onClose();
                }}
                onMouseEnter={() => setActiveIndex(i)}
                className={`flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm transition-colors ${
                  i === activeIndex ? "bg-surface-2 text-text" : "text-text-muted"
                }`}
              >
                <r.icon size={16} className={i === activeIndex ? "text-accent" : "text-text-faint"} />
                <span className="flex-1 truncate">{r.label}</span>
                <span className="text-xs text-text-faint">{r.sub}</span>
                {i === activeIndex && <CornerDownLeft size={13} className="text-text-faint" />}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
