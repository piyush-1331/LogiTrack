import {
  stats as fallbackStats,
  vehicles as fallbackVehicles,
  shipments as fallbackShipments,
  aiAlerts as fallbackAlerts,
  costTrend as fallbackCostTrend,
  utilization as fallbackUtilization,
  delaysByRegion as fallbackDelaysByRegion,
} from "../data/dummyData";

const API_BASE = "/api";

export async function getApiStatus() {
  try {
    const res = await fetch(`${API_BASE}/status`);
    if (!res.ok) throw new Error("Status check failed");
    return await res.json();
  } catch {
    return { status: "offline", database: "disconnected", compassUri: "mongodb://localhost:27017/logitwin_db" };
  }
}

export async function getStats() {
  try {
    const res = await fetch(`${API_BASE}/stats`);
    if (!res.ok) throw new Error("Failed to fetch stats");
    return await res.json();
  } catch (err) {
    console.warn("Using fallback stats data:", err.message);
    return fallbackStats;
  }
}

export async function getVehicles() {
  try {
    const res = await fetch(`${API_BASE}/vehicles`);
    if (!res.ok) throw new Error("Failed to fetch vehicles");
    return await res.json();
  } catch (err) {
    console.warn("Using fallback vehicles data:", err.message);
    return fallbackVehicles;
  }
}

export async function updateVehicle(id, updateData) {
  try {
    const res = await fetch(`${API_BASE}/vehicles/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updateData),
    });
    if (!res.ok) throw new Error("Failed to update vehicle");
    return await res.json();
  } catch (err) {
    console.warn("Failed to update vehicle via API:", err.message);
    return { id, ...updateData };
  }
}

export async function getShipments() {
  try {
    const res = await fetch(`${API_BASE}/shipments`);
    if (!res.ok) throw new Error("Failed to fetch shipments");
    return await res.json();
  } catch (err) {
    console.warn("Using fallback shipments data:", err.message);
    return fallbackShipments;
  }
}

export async function addShipment(shipmentData) {
  try {
    const res = await fetch(`${API_BASE}/shipments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(shipmentData),
    });
    if (!res.ok) throw new Error("Failed to add shipment");
    return await res.json();
  } catch (err) {
    console.warn("Using local fallback shipment addition:", err.message);
    const newId = `SH-${Math.floor(Math.random() * 9000) + 1000}`;
    return { id: newId, ...shipmentData, vehicle: "Unassigned", status: "unassigned" };
  }
}

export async function getAlerts() {
  try {
    const res = await fetch(`${API_BASE}/alerts`);
    if (!res.ok) throw new Error("Failed to fetch alerts");
    return await res.json();
  } catch (err) {
    console.warn("Using fallback alerts data:", err.message);
    return fallbackAlerts;
  }
}

export async function getAnalytics() {
  try {
    const res = await fetch(`${API_BASE}/analytics`);
    if (!res.ok) throw new Error("Failed to fetch analytics");
    return await res.json();
  } catch (err) {
    console.warn("Using fallback analytics data:", err.message);
    return {
      costTrend: fallbackCostTrend,
      utilization: fallbackUtilization,
      delaysByRegion: fallbackDelaysByRegion,
    };
  }
}

export async function runOptimizerApi() {
  try {
    const res = await fetch(`${API_BASE}/optimize`, { method: "POST" });
    if (!res.ok) throw new Error("Optimization call failed");
    return await res.json();
  } catch (err) {
    console.warn("Using fallback optimizer result:", err.message);
    return {
      vehicle: "T-105",
      route: "Vadodara → Rajkot via NH48 (skip Ahmedabad bypass)",
      consolidation: "Merge SH-4475 with SH-4471 — shared 40km corridor",
      cost: { before: 18400, after: 13950 },
      eta: { before: "5h 40m", after: "4h 05m" },
    };
  }
}

export async function runSimulatorApi(payload) {
  try {
    const res = await fetch(`${API_BASE}/simulate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Simulation call failed");
    return await res.json();
  } catch (err) {
    console.warn("Using fallback simulator result:", err.message);
    return {
      affected: 11,
      reallocations: [
        { shipment: "SH-4472", from: payload?.truck || "T-102", to: "T-101", note: "Adds 25 min to T-101's route" },
        { shipment: "SH-4478", from: payload?.truck || "T-102", to: "T-104", note: "Within capacity, no delay" },
      ],
      newRoute: "Surat → Pune via alternate SH-53, avoiding blocked NH66 segment",
      newEta: "6h 15m (+1h 30m vs. original plan)",
    };
  }
}

export async function registerUser(name, email, password, role, logisticProvider, phone) {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password, role, logisticProvider, phone }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Registration failed");
  return data;
}

export async function loginUser(email, password) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Login failed");
  return data;
}

export async function getLogisticsList() {
  try {
    const res = await fetch(`${API_BASE}/admin/logistics`);
    if (!res.ok) throw new Error("Failed to fetch logistics");
    return await res.json();
  } catch (err) {
    console.warn("Using fallback logistics list:", err.message);
    return [];
  }
}

export async function approveLogistic(id) {
  const res = await fetch(`${API_BASE}/admin/approve-logistic/${id}`, {
    method: "POST",
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to approve logistic");
  return data;
}

export async function getUsersList(logisticProviderId) {
  try {
    const url = logisticProviderId 
      ? `${API_BASE}/logistic/users?logisticProvider=${logisticProviderId}`
      : `${API_BASE}/logistic/users`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to fetch users");
    return await res.json();
  } catch (err) {
    console.warn("Using fallback users list:", err.message);
    return [];
  }
}

export async function approveUser(id) {
  const res = await fetch(`${API_BASE}/logistic/approve-user/${id}`, {
    method: "POST",
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to approve user");
  return data;
}

export async function getApprovedLogistics() {
  try {
    const res = await fetch(`${API_BASE}/auth/approved-logistics`);
    if (!res.ok) throw new Error("Failed to fetch approved logistics");
    return await res.json();
  } catch (err) {
    console.warn("Using fallback approved logistics:", err.message);
    return [];
  }
}

// ==========================================
// Operational Control Center Frontend APIs
// ==========================================

export async function getCompliances() {
  try {
    const res = await fetch(`${API_BASE}/compliance`);
    if (!res.ok) throw new Error("Failed to fetch compliances");
    return await res.json();
  } catch (err) {
    console.warn("Using compliance fallback:", err.message);
    return [
      { vehicleId: "T-101", driverName: "Raj Mehta", rcExpiry: "2027-05-12", pucExpiry: "2026-09-18", insuranceExpiry: "2026-11-20", fitnessExpiry: "2027-02-15", status: "Valid", driverContact: "+919876543210" },
      { vehicleId: "T-102", driverName: "Sanjay Rao", rcExpiry: "2028-02-14", pucExpiry: "2026-08-05", insuranceExpiry: "2026-10-10", fitnessExpiry: "2026-09-01", status: "Expired", driverContact: "+919876543211" },
      { vehicleId: "T-103", driverName: "Vikram Singh", rcExpiry: "2026-08-10", pucExpiry: "2026-07-20", insuranceExpiry: "2026-09-30", fitnessExpiry: "2026-12-05", status: "Expired", driverContact: "+919876543212" }
    ];
  }
}

export async function renewCompliance(id) {
  try {
    const res = await fetch(`${API_BASE}/compliance/renew/${id}`, { method: "POST" });
    if (!res.ok) throw new Error("Compliance renewal failed");
    return await res.json();
  } catch (err) {
    console.warn("Compliance renewal fallback:", err.message);
    return { success: true, message: `Mock renewal processed for ${id}` };
  }
}

export async function warnCompliance(id) {
  try {
    const res = await fetch(`${API_BASE}/compliance/warn/${id}`, { method: "POST" });
    if (!res.ok) throw new Error("Compliance warning failed");
    return await res.json();
  } catch (err) {
    console.warn("Compliance warning fallback:", err.message);
    return { success: true, message: `Mock WhatsApp compliance warning sent for ${id}` };
  }
}

export async function getDetentions() {
  try {
    const res = await fetch(`${API_BASE}/detention`);
    if (!res.ok) throw new Error("Failed to fetch detentions");
    return await res.json();
  } catch (err) {
    console.warn("Using detentions fallback:", err.message);
    return [
      { warehouse: "Sanand Factory", avgDockTime: 4.5, accruedCost: 38000, status: "critical", capacity: 78, lat: 22.98, lng: 72.38 },
      { warehouse: "Bhiwandi Hub", avgDockTime: 5.2, accruedCost: 45000, status: "critical", capacity: 85, lat: 19.28, lng: 73.04 },
      { warehouse: "Pune Depot", avgDockTime: 2.1, accruedCost: 12000, status: "normal", capacity: 45, lat: 18.52, lng: 73.85 }
    ];
  }
}

export async function sendGateAlert(warehouse) {
  try {
    const res = await fetch(`${API_BASE}/detention/alert`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ warehouse })
    });
    if (!res.ok) throw new Error("Failed to send gate alert");
    return await res.json();
  } catch (err) {
    console.warn("Gate alert fallback:", err.message);
    return { success: true, message: `Gate alert dispatched to ${warehouse}` };
  }
}

export async function generateDebitNote(warehouse, amount) {
  try {
    const res = await fetch(`${API_BASE}/detention/debit-note`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ warehouse, amount })
    });
    if (!res.ok) throw new Error("Failed to generate debit note");
    return await res.json();
  } catch (err) {
    console.warn("Debit note fallback:", err.message);
    return { success: true, message: `Debit note of ₹${amount} generated for ${warehouse}` };
  }
}

export async function getCustomers() {
  try {
    const res = await fetch(`${API_BASE}/customers`);
    if (!res.ok) throw new Error("Failed to fetch customers");
    return await res.json();
  } catch (err) {
    console.warn("Using customer profiles fallback:", err.message);
    return [];
  }
}

export async function getTransporters() {
  try {
    const res = await fetch(`${API_BASE}/transporters`);
    if (!res.ok) throw new Error("Failed to fetch transporters");
    return await res.json();
  } catch (err) {
    console.warn("Using transporters list fallback:", err.message);
    return [];
  }
}

export async function matchTransporters(source, destination) {
  try {
    const res = await fetch(`${API_BASE}/transporters/match?source=${source}&destination=${destination}`);
    if (!res.ok) throw new Error("Failed to match transporters");
    return await res.json();
  } catch (err) {
    console.warn("Transporter matching fallback:", err.message);
    return [];
  }
}

export async function updatePodStatus(id, podStatus, receiverStampVerified, ocrWeight, ocrInvoiceNo) {
  try {
    const res = await fetch(`${API_BASE}/shipments/pod/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ podStatus, receiverStampVerified, ocrWeight, ocrInvoiceNo })
    });
    if (!res.ok) throw new Error("Failed to update POD status");
    return await res.json();
  } catch (err) {
    console.warn("POD status update fallback:", err.message);
    return { id, podStatus, receiverStampVerified, ocrWeight, ocrInvoiceNo };
  }
}

export async function getReconciliationLedger() {
  try {
    const res = await fetch(`${API_BASE}/reconciliation`);
    if (!res.ok) throw new Error("Failed to fetch reconciliation ledger");
    return await res.json();
  } catch (err) {
    console.warn("Reconciliation ledger fallback:", err.message);
    return [];
  }
}

