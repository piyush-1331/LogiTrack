// LogiTrack Assistant — a lightweight, dependency-free reply engine.
// It reasons over the same dummy data the dashboard renders, so answers
// stay consistent with what's on screen. Swap the matchers below for a
// real LLM/backend call once the FastAPI service is wired up — the
// Chatbot component only needs `getAssistantReply(text)` to keep working.

import { stats, vehicles, shipments, aiAlerts, costTrend, utilization, delaysByRegion } from "../data/dummyData";

const inr = (n) => `₹${n.toLocaleString("en-IN")}`;

const norm = (s) => s.trim().toLowerCase();

function findVehicle(q) {
  return vehicles.find((v) => norm(v.id) === norm(q) || norm(v.driver).includes(norm(q)));
}

function findShipment(q) {
  return shipments.find((s) => norm(s.id) === norm(q));
}

function vehicleLine(v) {
  return `${v.id} — ${v.driver}, ${v.route}${v.eta !== "—" ? `, ETA ${v.eta}` : ""}, load ${v.load}%, status ${v.status}.`;
}

function shipmentLine(s) {
  return `${s.id}: ${s.source} → ${s.destination}, ${s.weight}, ${s.priority} priority, due ${s.deadline}, vehicle ${s.vehicle}, status ${s.status}.`;
}

const QUICK = {
  fleet: { label: "Fleet status", query: "fleet status" },
  delayed: { label: "Delayed shipments", query: "delayed shipments" },
  savings: { label: "This month's savings", query: "cost savings" },
  alerts: { label: "Active alerts", query: "alerts" },
  optimize: { label: "Run optimizer", to: "/optimizer" },
  help: { label: "What can you ask?", query: "help" },
};

const GREETING_CHIPS = [QUICK.fleet, QUICK.delayed, QUICK.savings, QUICK.alerts];

// Each matcher returns a reply object or null if it doesn't apply.
// Reply shape: { text: string, quickReplies?: [{label, query?, to?}] }
const matchers = [
  // Greetings
  (q, raw) => {
    if (/^(hi|hello|hey|yo|sup)\b/.test(q)) {
      return {
        text: "Hey! I'm the LogiTrack Assistant — ask me about a shipment, a vehicle, delays, alerts, or cost savings.",
        quickReplies: GREETING_CHIPS,
      };
    }
    return null;
  },

  (q) => {
    if (/thank|thanks|thx/.test(q)) {
      return { text: "Anytime — I'm always watching the yard. Anything else?", quickReplies: GREETING_CHIPS };
    }
    return null;
  },

  // Help / capabilities
  (q) => {
    if (/^help$|what can you|what do you do|capabilities|commands/.test(q)) {
      return {
        text:
          "I can help with:\n" +
          "• Shipment lookups — e.g. \"SH-4472\" or \"delayed shipments\"\n" +
          "• Vehicle & driver status — e.g. \"T-102\" or \"Raj Mehta\"\n" +
          "• Fleet & shipment overview stats\n" +
          "• Active AI alerts\n" +
          "• Cost savings & utilization trends\n" +
          "• Unassigned shipments needing a vehicle",
        quickReplies: GREETING_CHIPS,
      };
    }
    return null;
  },

  // Direct shipment ID lookup, e.g. "SH-4472" or "sh4472" or "status of sh-4472"
  (q, raw) => {
    const m = raw.match(/sh-?\s?(\d{3,5})/i);
    if (m) {
      const id = `SH-${m[1]}`;
      const s = findShipment(id);
      if (s) {
        const urgent = s.status === "delayed" || s.status === "unassigned";
        return {
          text: `${shipmentLine(s)}${urgent ? " ⚠ This one needs attention." : ""}`,
          quickReplies: s.status === "unassigned" ? [QUICK.optimize] : [{ label: "Any other delays?", query: "delayed shipments" }],
        };
      }
      return { text: `I don't have a shipment matching "${id}" — try the Shipments page or check the ID.` };
    }
    return null;
  },

  // Direct vehicle ID or driver name lookup, e.g. "T-102" or "where is Raj Mehta"
  (q, raw) => {
    const idMatch = raw.match(/\bT-?\s?(\d{3})\b/i);
    const whereDriver = raw.match(/(?:where(?:'s| is)?|find|locate|status of)\s+([a-z\s]+)/i);
    let v = idMatch ? findVehicle(`T-${idMatch[1]}`) : null;
    if (!v && whereDriver) v = findVehicle(whereDriver[1]);
    if (!v && /driver|vehicle|truck/.test(q)) {
      for (const cand of vehicles) {
        if (norm(raw).includes(norm(cand.driver.split(" ")[0])) || norm(raw).includes(norm(cand.id))) {
          v = cand;
          break;
        }
      }
    }
    if (v) {
      const line = vehicleLine(v);
      const extra =
        v.status === "delayed"
          ? " I'd flag this one — running behind schedule."
          : v.status === "idle"
          ? " It's free — a good candidate for the next unassigned load."
          : "";
      return {
        text: `${line}${extra}`,
        quickReplies: v.status === "idle" ? [{ label: "Show unassigned shipments", query: "unassigned shipments" }] : GREETING_CHIPS.slice(0, 2),
      };
    }
    return null;
  },

  // Delayed shipments / vehicles
  (q) => {
    if (/delay/.test(q)) {
      const delayedShipments = shipments.filter((s) => s.status === "delayed");
      const delayedVehicles = vehicles.filter((v) => v.status === "delayed");
      if (!delayedShipments.length && !delayedVehicles.length) {
        return { text: "Nothing delayed right now — the fleet is running on schedule." };
      }
      const lines = [];
      if (delayedShipments.length) {
        lines.push(`Delayed shipments (${delayedShipments.length}):`);
        delayedShipments.forEach((s) => lines.push(`• ${shipmentLine(s)}`));
      }
      if (delayedVehicles.length) {
        lines.push(`Delayed vehicles (${delayedVehicles.length}):`);
        delayedVehicles.forEach((v) => lines.push(`• ${vehicleLine(v)}`));
      }
      return { text: lines.join("\n"), quickReplies: [QUICK.optimize, QUICK.alerts] };
    }
    return null;
  },

  // Unassigned shipments
  (q) => {
    if (/unassign/.test(q)) {
      const un = shipments.filter((s) => s.status === "unassigned");
      if (!un.length) return { text: "Every shipment currently has a vehicle assigned." };
      const idle = vehicles.filter((v) => v.status === "idle");
      const lines = [`Unassigned shipments (${un.length}):`, ...un.map((s) => `• ${shipmentLine(s)}`)];
      if (idle.length) {
        lines.push(`Idle vehicles that could take one: ${idle.map((v) => v.id).join(", ")}.`);
      }
      return { text: lines.join("\n"), quickReplies: [QUICK.optimize] };
    }
    return null;
  },

  // Alerts
  (q) => {
    if (/alert|issue|problem|warning/.test(q)) {
      if (!aiAlerts.length) return { text: "No active alerts — all clear." };
      const lines = ["Active AI alerts:", ...aiAlerts.map((a) => `• [${a.level.toUpperCase()}] ${a.text}`)];
      return { text: lines.join("\n"), quickReplies: [QUICK.delayed] };
    }
    return null;
  },

  // Fleet / vehicle overview
  (q) => {
    if (/fleet|all vehicles|vehicle status|trucks?\b/.test(q)) {
      const moving = vehicles.filter((v) => v.status === "moving").length;
      const idle = vehicles.filter((v) => v.status === "idle").length;
      const delayed = vehicles.filter((v) => v.status === "delayed").length;
      const lines = [
        `${vehicles.length} vehicles total — ${moving} moving, ${idle} idle, ${delayed} delayed.`,
        ...vehicles.map((v) => `• ${vehicleLine(v)}`),
      ];
      return { text: lines.join("\n") };
    }
    return null;
  },

  // Cost / savings
  (q) => {
    if (/saving|cost/.test(q)) {
      const latest = costTrend[costTrend.length - 1];
      const prev = costTrend[costTrend.length - 2];
      const delta = prev ? latest.savings - prev.savings : 0;
      return {
        text:
          `Total savings to date: ${inr(stats.costSavings)}.\n` +
          `${latest.month}: cost ${inr(latest.cost)}, savings ${inr(latest.savings)}` +
          (prev ? ` (${delta >= 0 ? "+" : ""}${inr(delta)} vs ${prev.month}).` : "."),
        quickReplies: [{ label: "See full trend", to: "/analytics" }],
      };
    }
    return null;
  },

  // Utilization
  (q) => {
    if (/utiliz|idle rate|empty (trip|return)/.test(q)) {
      const lines = utilization.map((u) => `• ${u.name}: ${u.value}%`);
      return { text: ["Fleet utilization:", ...lines].join("\n"), quickReplies: [{ label: "Regional delays", query: "delays by region" }] };
    }
    return null;
  },

  // Delays by region
  (q) => {
    if (/region|by city|where.*delay/.test(q)) {
      const sorted = [...delaysByRegion].sort((a, b) => b.delays - a.delays);
      const lines = sorted.map((r) => `• ${r.region}: ${r.delays} delay${r.delays === 1 ? "" : "s"}`);
      return { text: ["Delays by region:", ...lines].join("\n") };
    }
    return null;
  },

  // Overview / stats / summary
  (q) => {
    if (/overview|summary|how many|stats|dashboard/.test(q)) {
      return {
        text:
          `Right now: ${stats.activeVehicles} active vehicles, ${stats.activeShipments} active shipments, ` +
          `${stats.delayedShipments} delayed, ${stats.emptyTrips} empty trips, and ${inr(stats.costSavings)} saved to date.`,
        quickReplies: [QUICK.delayed, QUICK.alerts, QUICK.savings],
      };
    }
    return null;
  },

  // Optimizer / route suggestions
  (q) => {
    if (/optimi[sz]e|best route|consolidat/.test(q)) {
      return {
        text: "The AI Optimizer can re-score routes and suggest consolidations across active shipments — want me to open it?",
        quickReplies: [QUICK.optimize],
      };
    }
    return null;
  },
];

const FALLBACKS = [
  "I didn't quite catch that. Try a shipment ID like SH-4472, a vehicle like T-102, or ask about delays, alerts, or savings.",
  "Not sure I follow — I'm best at questions about shipments, vehicles, delays, alerts, and cost savings.",
];

export function getAssistantReply(raw) {
  const q = norm(raw);
  if (!q) return { text: "Go ahead, ask me anything about the fleet." };

  for (const m of matchers) {
    const result = m(q, raw);
    if (result) return result;
  }

  const fallback = FALLBACKS[Math.floor(Math.random() * FALLBACKS.length)];
  return { text: fallback, quickReplies: GREETING_CHIPS };
}

export const STARTER_CHIPS = GREETING_CHIPS;
