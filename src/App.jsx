import { useEffect, useState } from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import CommandPalette from "./components/CommandPalette";
import Chatbot from "./components/Chatbot";
import MovingTruckFooter from "./components/MovingTruckFooter";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./pages/AdminDashboard";
import LogisticDashboard from "./pages/LogisticDashboard";
import UserDashboard from "./pages/UserDashboard";
import Shipments from "./pages/Shipments";
import Vehicles from "./pages/Vehicles";
import Optimizer from "./pages/Optimizer";
import Simulator from "./pages/Simulator";
import Analytics from "./pages/Analytics";
import ActionCenter from "./pages/ActionCenter";
import TransporterMatch from "./pages/TransporterMatch";
import Detention from "./pages/Detention";
import PodCenter from "./pages/PodCenter";
import Reconciliation from "./pages/Reconciliation";
import Compliance from "./pages/Compliance";
import Customers from "./pages/Customers";
import Transporters from "./pages/Transporters";
import MyLogisticPartner from "./pages/MyLogisticPartner";
import AdminLogisticsList from "./pages/AdminLogisticsList";

const TITLES = {
  "/": "Operations Command Center",
  "/shipments": "Shipment Management",
  "/vehicles": "Vehicles & Live Map",
  "/optimizer": "AI Optimizer",
  "/simulator": "What-If Simulator",
  "/analytics": "Analytics Dashboard",
  "/action-center": "Operations Action Center",
  "/transporter-match": "Smart Transporter Match",
  "/detention": "Detention & Demurrage Monitor",
  "/pod-center": "Proof of Delivery Center",
  "/reconciliation": "Invoice Reconciliation",
  "/compliance": "RTO Expiry & Compliance",
  "/customers": "Customer Logistics Profiles",
  "/transporters": "Transporter Scorecards",
  "/logistic-partner": "My Logistic Partner",
  "/admin/logistics": "Logistic Providers List"
};

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("user");
    return stored ? JSON.parse(stored) : null;
  });
  const [theme, setTheme] = useState("light");

  const location = useLocation();
  const title = TITLES[location.pathname] ?? "LogiTrack";

  useEffect(() => {
    // Reset to light mode whenever login status changes
    if (user) {
      setTheme("light");
      document.documentElement.classList.remove("dark");
    }
  }, [user]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
  };

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      if (next === "dark") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
      return next;
    });
  };

  // Auth Guard: Redirect unauthenticated operators to login/register
  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Login onLoginSuccess={setUser} />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <div className="flex min-h-screen bg-bg text-text">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} user={user} onLogout={handleLogout} />
      <div className="flex min-h-screen flex-1 flex-col">
        <Navbar title={title} onMenuClick={() => setSidebarOpen(true)} onSearchClick={() => setPaletteOpen(true)} user={user} theme={theme} onToggleTheme={toggleTheme} />
        <main className="flex-1 p-5 lg:p-6 pb-12 lg:pb-12 animate-fade-in">
          <Routes>
            {/* Dashboard Router */}
            {user.role === "admin" && <Route path="/" element={<AdminDashboard />} />}
            {user.role === "logistic" && <Route path="/" element={<LogisticDashboard />} />}
            {user.role === "user" && <Route path="/" element={<UserDashboard />} />}

            {/* Admin Routes */}
            {user.role === "admin" && (
              <>
                <Route path="/analytics" element={<Analytics />} />
                <Route path="/compliance" element={<Compliance />} />
                <Route path="/detention" element={<Detention />} />
                <Route path="/reconciliation" element={<Reconciliation />} />
                <Route path="/customers" element={<Customers />} />
                <Route path="/transporters" element={<Transporters />} />
                <Route path="/admin/logistics" element={<AdminLogisticsList />} />
              </>
            )}

            {/* Logistic Routes */}
            {user.role === "logistic" && (
              <>
                <Route path="/shipments" element={<Shipments />} />
                <Route path="/vehicles" element={<Vehicles />} />
                <Route path="/optimizer" element={<Optimizer />} />
                <Route path="/simulator" element={<Simulator />} />
                <Route path="/action-center" element={<ActionCenter />} />
                <Route path="/transporter-match" element={<TransporterMatch />} />
                <Route path="/detention" element={<Detention />} />
                <Route path="/pod-center" element={<PodCenter />} />
                <Route path="/reconciliation" element={<Reconciliation />} />
                <Route path="/compliance" element={<Compliance />} />
                <Route path="/customers" element={<Customers />} />
                <Route path="/transporters" element={<Transporters />} />
              </>
            )}

            {/* User Routes */}
            {user.role === "user" && (
              <>
                <Route path="/shipments" element={<Shipments />} />
                <Route path="/logistic-partner" element={<MyLogisticPartner />} />
                <Route path="/pod-center" element={<PodCenter />} />
                <Route path="/reconciliation" element={<Reconciliation />} />
                <Route path="/compliance" element={<Compliance />} />
              </>
            )}

            {/* Catch-all Redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <Chatbot />
      <MovingTruckFooter />
    </div>
  );
}
