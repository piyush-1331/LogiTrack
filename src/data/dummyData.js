// Dummy data — swap for real API calls to FastAPI once the backend is ready.

export const stats = {
  activeVehicles: 24,
  activeShipments: 86,
  delayedShipments: 7,
  emptyTrips: 5,
  costSavings: 128400,
};

export const vehicles = [
  { id: "T-101", driver: "Raj Mehta", status: "moving", route: "Vadodara → Ahmedabad", eta: "2h 10m", load: 82, lat: 22.31, lng: 73.19 },
  { id: "T-102", driver: "Sanjay Rao", status: "delayed", route: "Surat → Pune", eta: "4h 45m", load: 95, lat: 21.17, lng: 72.83 },
  { id: "T-103", driver: "Vikram Singh", status: "idle", route: "Depot — Vadodara", eta: "—", load: 0, lat: 22.30, lng: 73.18 },
  { id: "T-104", driver: "Farhan Ali", status: "moving", route: "Mumbai → Nashik", eta: "1h 25m", load: 61, lat: 19.20, lng: 73.10 },
  { id: "T-105", driver: "Deepak Nair", status: "moving", route: "Ahmedabad → Rajkot", eta: "3h 05m", load: 74, lat: 22.98, lng: 71.20 },
  { id: "T-106", driver: "Aman Verma", status: "idle", route: "Depot — Surat", eta: "—", load: 0, lat: 21.16, lng: 72.82 },
];

export const shipments = [
  { id: "SH-4471", source: "Vadodara", destination: "Ahmedabad", weight: "1.2t", priority: "High", deadline: "Today, 6:00 PM", vehicle: "T-101", status: "on-time" },
  { id: "SH-4472", source: "Surat", destination: "Pune", weight: "2.4t", priority: "Critical", deadline: "Today, 4:30 PM", vehicle: "T-102", status: "delayed" },
  { id: "SH-4473", source: "Mumbai", destination: "Nashik", weight: "0.8t", priority: "Medium", deadline: "Tomorrow, 9:00 AM", vehicle: "T-104", status: "on-time" },
  { id: "SH-4474", source: "Ahmedabad", destination: "Rajkot", weight: "1.6t", priority: "High", deadline: "Today, 8:00 PM", vehicle: "T-105", status: "on-time" },
  { id: "SH-4475", source: "Vadodara", destination: "Indore", weight: "3.1t", priority: "Medium", deadline: "Tomorrow, 2:00 PM", vehicle: "Unassigned", status: "unassigned" },
];

export const aiAlerts = [
  { id: 1, level: "warning", text: "T-102 is 45 min behind schedule on the Surat–Pune leg." },
  { id: 2, level: "success", text: "Consolidation opportunity found: SH-4473 + SH-4476 share a route segment." },
  { id: 3, level: "danger", text: "Route blockage reported near Nashik — 3 shipments may be affected." },
];

export const costTrend = [
  { month: "Mar", cost: 412000, savings: 38000 },
  { month: "Apr", cost: 398000, savings: 46000 },
  { month: "May", cost: 405000, savings: 51000 },
  { month: "Jun", cost: 376000, savings: 64000 },
  { month: "Jul", cost: 361000, savings: 79000 },
  { month: "Aug", cost: 344000, savings: 96000 },
];

export const utilization = [
  { name: "Utilized", value: 74 },
  { name: "Idle", value: 16 },
  { name: "Empty return", value: 10 },
];

export const delaysByRegion = [
  { region: "Vadodara", delays: 3 },
  { region: "Surat", delays: 7 },
  { region: "Ahmedabad", delays: 2 },
  { region: "Mumbai", delays: 5 },
  { region: "Pune", delays: 4 },
];
