import { NavLink } from "react-router-dom";
import { 
  LayoutDashboard, Package, Truck, Sparkles, GitBranch, BarChart3, Route, LogOut, 
  ShieldAlert, Clock, FileText, Scale, ShieldCheck, Users, Award, Bot
} from "lucide-react";

const NAV = [
  { to: "/", label: "Overview Center", icon: LayoutDashboard, end: true, roles: ["admin", "logistic", "user"] },
  { to: "/action-center", label: "Action Center", icon: ShieldAlert, roles: ["logistic"] },
  { to: "/shipments", label: "Shipments", icon: Package, roles: ["logistic", "user"] },
  { to: "/vehicles", label: "Fleet Availability", icon: Truck, roles: ["logistic"] },
  { to: "/transporter-match", label: "Transporter Match", icon: Route, roles: ["logistic"] },
  { to: "/detention", label: "Detention Monitor", icon: Clock, roles: ["admin", "logistic"] },
  { to: "/pod-center", label: "POD Upload & Status", icon: FileText, roles: ["logistic", "user"] },
  { to: "/reconciliation", label: "Approved Payments", icon: Scale, roles: ["admin", "logistic", "user"] },
  { to: "/compliance", label: "Self Compliance", icon: ShieldCheck, roles: ["admin", "logistic", "user"] },
  { to: "/customers", label: "Customer Profiles", icon: Users, roles: ["admin", "logistic"] },
  { to: "/transporters", label: "Carrier Scorecards", icon: Award, roles: ["admin", "logistic"] },
  { to: "/admin/logistics", label: "Logistic Providers", icon: Users, roles: ["admin"] },
  { to: "/logistic-partner", label: "Logistic Partners", icon: ShieldCheck, roles: ["user"] },
  { to: "/analytics", label: "Analytics Control", icon: BarChart3, roles: ["admin"] },
  { to: "/optimizer", label: "AI Optimizer", icon: Sparkles, roles: ["logistic"] },
  { to: "/simulator", label: "Disruption Simulator", icon: GitBranch, roles: ["logistic"] },
];

export default function Sidebar({ open, onClose, user, onLogout }) {
  const filteredNav = NAV.filter(item => item.roles.includes(user?.role));

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-[9990] bg-black/60 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed z-[9995] flex h-screen w-64 flex-col border-r border-border bg-surface transition-transform lg:sticky lg:top-0 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand logo */}
        <div className="flex items-center gap-2.5 px-5 py-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-accent text-ink shadow-glow">
            <Route size={18} strokeWidth={2.5} />
          </div>
          <span className="font-display text-xl font-bold uppercase tracking-wide text-text">
            LogiTrack
          </span>
        </div>
        <div className="hazard-stripe mx-5 h-[3px] rounded-full opacity-80" />

        {/* Navigation links */}
        <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
          {filteredNav.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md border-l-2 px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "border-accent bg-surface-2 text-text"
                    : "border-transparent text-text-muted hover:bg-surface-2 hover:text-text"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={18} className={isActive ? "text-accent" : ""} strokeWidth={2} />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User profile section & Logout */}
        <div className="route-divider mx-5" />
        <div className="px-5 py-4">
          <div className="flex items-center gap-3 mb-4 rounded-lg bg-surface-2/50 p-2 border border-border/50">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-ink font-bold uppercase shrink-0">
              {user?.name?.[0] || "U"}
            </div>
            <div className="truncate">
              <div className="text-xs font-bold text-text truncate">{user?.name}</div>
              <div className="text-[9px] font-mono text-accent uppercase tracking-wider font-semibold">{user?.role} Portal</div>
            </div>
          </div>

          <button
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-danger hover:bg-danger-dim/10 hover:text-danger transition-colors cursor-pointer"
          >
            <LogOut size={18} />
            <span>Logout Terminal</span>
          </button>
        </div>

      </aside>
    </>
  );
}
