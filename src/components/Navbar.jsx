import { useEffect, useState } from "react";
import { Bell, Menu, Search, Database, Sun, Moon, User, CheckCircle, AlertTriangle, Clock, Truck, ShieldAlert } from "lucide-react";
import { getApiStatus } from "../api/client";

export default function Navbar({ title, onMenuClick, onSearchClick, user, theme, onToggleTheme }) {
  const [dbStatus, setDbStatus] = useState({ status: "checking", database: "disconnected" });
  const [showProfile, setShowProfile] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    let active = true;
    const checkStatus = async () => {
      const data = await getApiStatus();
      if (active) setDbStatus(data);
    };
    checkStatus();
    const interval = setInterval(checkStatus, 10000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  const notifications = [
    { id: 1, type: "delay", text: "Vehicle T-102 route segment delayed on SH-53.", time: "10m ago", icon: AlertTriangle, color: "text-danger" },
    { id: 2, type: "pod", text: "POD uploaded for Shipment SH-4472. Awaiting review.", time: "25m ago", icon: CheckCircle, color: "text-success" },
    { id: 3, type: "detention", text: "Bhiwandi Hub turnaround limit warnings active.", time: "1h ago", icon: Clock, color: "text-warning" },
    { id: 4, type: "dispatch", text: "Cargo SH-4475 assigned to carrier T-101.", time: "3h ago", icon: Truck, color: "text-accent" },
  ];

  return (
    <header className="sticky top-0 z-[1010] flex items-center justify-between gap-4 border-b border-border bg-bg/95 px-5 py-4 backdrop-blur">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-text-muted hover:bg-surface-2 lg:hidden"
        >
          <Menu size={20} />
        </button>
        <h1 className="font-display text-2xl font-bold uppercase tracking-wide text-text">{title}</h1>
      </div>

      <div className="flex items-center gap-3 relative">

        <button
          onClick={onSearchClick}
          className="hidden items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text-faint transition-colors hover:border-accent/40 hover:text-text-muted md:flex"
        >
          <Search size={16} />
          <span>Search shipments, vehicles…</span>
          <kbd className="ml-3 rounded border border-border bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-text-faint">⌘K</kbd>
        </button>
        <button onClick={onSearchClick} className="rounded-lg p-2 text-text-muted hover:bg-surface-2 md:hidden">
          <Search size={18} />
        </button>
        
        {/* Theme Toggle Button */}
        <button
          onClick={onToggleTheme}
          className="rounded-lg p-2 text-text-muted hover:bg-surface-2 cursor-pointer"
          title={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
        >
          {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        {/* Notifications Icon and Dropdown */}
        <div className="relative">
          <button 
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfile(false);
            }}
            className="relative rounded-lg p-2 text-text-muted hover:bg-surface-2 cursor-pointer"
          >
            <Bell size={18} />
            <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-danger" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 z-[1050] w-80 rounded-xl border border-border bg-surface shadow-xl p-4 animate-rise-in text-xs space-y-3">
              <div className="flex items-center justify-between border-b border-border/40 pb-2">
                <span className="font-bold text-text uppercase tracking-wider font-mono">Terminal updates</span>
                <span className="text-[10px] text-accent font-semibold cursor-pointer hover:underline" onClick={() => setShowNotifications(false)}>Dismiss</span>
              </div>
              <div className="space-y-2.5 max-h-[240px] overflow-y-auto pr-1">
                {notifications.map(n => {
                  const Icon = n.icon;
                  return (
                    <div key={n.id} className="flex gap-2.5 items-start p-2 rounded hover:bg-surface-2/65 transition">
                      <Icon size={14} className={`${n.color} shrink-0 mt-0.5`} />
                      <div className="space-y-0.5">
                        <p className="text-text font-medium leading-relaxed">{n.text}</p>
                        <p className="text-[9px] text-text-faint font-mono">{n.time}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Profile Avatar Icon and Dropdown */}
        <div className="relative">
          <button 
            onClick={() => {
              setShowProfile(!showProfile);
              setShowNotifications(false);
            }}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-3 border border-border hover:border-accent transition font-display text-sm font-bold text-text uppercase cursor-pointer"
          >
            {user?.name?.[0] || "U"}
          </button>

          {showProfile && (
            <div className="absolute right-0 mt-2 z-[1050] w-64 rounded-xl border border-border bg-surface shadow-xl p-4 animate-rise-in space-y-4 text-xs">
              <div className="flex items-center gap-3 border-b border-border/40 pb-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-ink font-bold uppercase text-sm shrink-0">
                  {user?.name?.[0] || "U"}
                </div>
                <div className="truncate">
                  <div className="font-bold text-text truncate">{user?.name}</div>
                  <div className="text-[10px] text-text-faint font-mono truncate">{user?.email}</div>
                </div>
              </div>

              <div className="space-y-2 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-text-muted uppercase font-mono tracking-wider text-[9px]">Account Role</span>
                  <span className="font-bold text-text uppercase tracking-wider text-[9.5px] text-accent">{user?.role} Portal</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted uppercase font-mono tracking-wider text-[9px]">Phone</span>
                  <span className="font-semibold text-text font-mono">{user?.phone || "+91 98765 43210"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted uppercase font-mono tracking-wider text-[9px]">Approval Status</span>
                  <span className="px-1.5 py-0.5 rounded bg-success-dim/15 text-success font-bold font-mono text-[9px] uppercase border border-success/20">
                    {user?.status || "Approved"}
                  </span>
                </div>
              </div>

              <button 
                onClick={() => setShowProfile(false)}
                className="w-full flex h-8 items-center justify-center rounded bg-surface border border-border text-text font-bold uppercase tracking-wider transition hover:bg-surface-3 cursor-pointer text-[10px]"
              >
                Close Profile
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

