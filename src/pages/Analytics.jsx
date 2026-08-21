import { useEffect, useState } from "react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, BarChart, Bar,
} from "recharts";
import { getAnalytics } from "../api/client";
import { costTrend as fallbackCostTrend, utilization as fallbackUtilization, delaysByRegion as fallbackDelaysByRegion } from "../data/dummyData";
import Card from "../components/Card";

const PIE_COLORS = ["#d97706", "#94907f", "#ea580c"];

const tooltipStyle = {
  background: "#ffffff",
  border: "1px solid #e0dbcb",
  borderRadius: 8,
  fontSize: 12,
  color: "#211f1a",
  boxShadow: "0 16px 32px -20px rgba(33,31,26,0.25)",
};

export default function Analytics() {
  const [data, setData] = useState({
    costTrend: fallbackCostTrend,
    utilization: fallbackUtilization,
    delaysByRegion: fallbackDelaysByRegion,
  });

  useEffect(() => {
    getAnalytics().then(setData);
  }, []);

  const { costTrend, utilization, delaysByRegion } = data;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <Card title="Transportation Cost vs. AI Savings" className="lg:col-span-2">
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={costTrend}>
            <defs>
              <linearGradient id="cost" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#dc2626" stopOpacity={0.32} />
                <stop offset="100%" stopColor="#dc2626" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="savings" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#65a30d" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#65a30d" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e0dbcb" vertical={false} />
            <XAxis dataKey="month" stroke="#94907f" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#94907f" fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={tooltipStyle} />
            <Area type="monotone" dataKey="cost" stroke="#dc2626" fill="url(#cost)" strokeWidth={2} name="Cost (₹)" />
            <Area type="monotone" dataKey="savings" stroke="#65a30d" fill="url(#savings)" strokeWidth={2} name="AI Savings (₹)" />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      <Card title="Vehicle Utilization">
        <ResponsiveContainer width="100%" height={240}>
          <PieChart>
            <Pie data={utilization} dataKey="value" nameKey="name" innerRadius={60} outerRadius={90} paddingAngle={3}>
              {utilization.map((_, i) => (
                <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} stroke="none" />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
          </PieChart>
        </ResponsiveContainer>
        <div className="mt-2 flex flex-wrap justify-center gap-4 text-xs text-text-muted">
          {utilization.map((u, i) => (
            <span key={u.name} className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ background: PIE_COLORS[i] }} />
              {u.name} — {u.value}%
            </span>
          ))}
        </div>
      </Card>

      <Card title="Delivery Delays by Region">
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={delaysByRegion}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e0dbcb" vertical={false} />
            <XAxis dataKey="region" stroke="#94907f" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#94907f" fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "#f1eee4" }} />
            <Bar dataKey="delays" fill="#d97706" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
}
