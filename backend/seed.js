import mongoose from "mongoose";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import Stats from "./models/Stats.js";
import Vehicle from "./models/Vehicle.js";
import Shipment from "./models/Shipment.js";
import Alert from "./models/Alert.js";
import { CostTrend, Utilization, DelayRegion } from "./models/Analytics.js";
import User from "./models/User.js";
import Detention from "./models/Detention.js";
import Compliance from "./models/Compliance.js";
import Transporter from "./models/Transporter.js";
import Customer from "./models/Customer.js";
import bcrypt from "bcryptjs";

dotenv.config();

const initialStats = {
  activeVehicles: 24,
  activeShipments: 86,
  delayedShipments: 7,
  emptyTrips: 5,
  costSavings: 128400,
};

const initialVehicles = [
  { id: "T-101", driver: "Raj Mehta", status: "moving", route: "Vadodara → Ahmedabad", eta: "2h 10m", load: 82, lat: 22.31, lng: 73.19 },
  { id: "T-102", driver: "Sanjay Rao", status: "delayed", route: "Surat → Pune", eta: "4h 45m", load: 95, lat: 21.17, lng: 72.83 },
  { id: "T-103", driver: "Vikram Singh", status: "idle", route: "Depot — Vadodara", eta: "—", load: 0, lat: 22.30, lng: 73.18 },
  { id: "T-104", driver: "Farhan Ali", status: "moving", route: "Mumbai → Nashik", eta: "1h 25m", load: 61, lat: 19.20, lng: 73.10 },
  { id: "T-105", driver: "Deepak Nair", status: "moving", route: "Ahmedabad → Rajkot", eta: "3h 05m", load: 74, lat: 22.98, lng: 71.20 },
  { id: "T-106", driver: "Aman Verma", status: "idle", route: "Depot — Surat", eta: "—", load: 0, lat: 21.16, lng: 72.82 },
];

const initialShipments = [
  {
    id: "SH-4471",
    source: "Vadodara",
    destination: "Ahmedabad",
    weight: "1.2t",
    priority: "High",
    deadline: "Today, 6:00 PM",
    vehicle: "T-101",
    status: "on-time",
    podStatus: "Verified",
    podFile: "challan_sh_4471.pdf",
    receiverStampVerified: true,
    ocrWeight: "1.2t",
    ocrInvoiceNo: "INV-9901",
    erpCost: 12500,
    transporterBill: 12500,
    reconStatus: "Reconciled"
  },
  {
    id: "SH-4472",
    source: "Surat",
    destination: "Pune",
    weight: "2.4t",
    priority: "Critical",
    deadline: "Today, 4:30 PM",
    vehicle: "T-102",
    status: "delayed",
    podStatus: "Verification Required",
    podFile: "challan_sh_4472.pdf",
    receiverStampVerified: false,
    ocrWeight: "2.35t",
    ocrInvoiceNo: "INV-9902",
    erpCost: 18400,
    transporterBill: 19200,
    reconStatus: "Disputed",
    discrepancyReason: "Detention fee discrepancy (transporter charged additional ₹800)"
  },
  {
    id: "SH-4473",
    source: "Mumbai",
    destination: "Nashik",
    weight: "0.8t",
    priority: "Medium",
    deadline: "Tomorrow, 9:00 AM",
    vehicle: "T-104",
    status: "on-time",
    podStatus: "Verified",
    podFile: "challan_sh_4473.pdf",
    receiverStampVerified: true,
    ocrWeight: "0.8t",
    ocrInvoiceNo: "INV-9903",
    erpCost: 8500,
    transporterBill: 8500,
    reconStatus: "Reconciled"
  },
  {
    id: "SH-4474",
    source: "Ahmedabad",
    destination: "Rajkot",
    weight: "1.6t",
    priority: "High",
    deadline: "Today, 8:00 PM",
    vehicle: "T-105",
    status: "on-time",
    podStatus: "Verified",
    podFile: "challan_sh_4474.pdf",
    receiverStampVerified: true,
    ocrWeight: "1.6t",
    ocrInvoiceNo: "INV-9904",
    erpCost: 14200,
    transporterBill: 14200,
    reconStatus: "Reconciled"
  },
  {
    id: "SH-4475",
    source: "Vadodara",
    destination: "Indore",
    weight: "3.1t",
    priority: "Medium",
    deadline: "Tomorrow, 2:00 PM",
    vehicle: "Unassigned",
    status: "unassigned",
    podStatus: "Pending",
    podFile: "",
    receiverStampVerified: false,
    ocrWeight: "",
    ocrInvoiceNo: "",
    erpCost: 22000,
    transporterBill: 0,
    reconStatus: "Unprocessed"
  },
  {
    id: "SH-4476",
    source: "Vadodara",
    destination: "Mumbai",
    weight: "2.1t",
    priority: "High",
    deadline: "Tomorrow, 5:00 PM",
    vehicle: "Unassigned",
    status: "unassigned",
    podStatus: "Pending",
    podFile: "",
    receiverStampVerified: false,
    ocrWeight: "",
    ocrInvoiceNo: "",
    erpCost: 16500,
    transporterBill: 0,
    reconStatus: "Unprocessed"
  }
];

const initialAlerts = [
  { id: 1, level: "warning", text: "T-102 is 45 min behind schedule on the Surat–Pune leg." },
  { id: 2, level: "success", text: "Consolidation opportunity found: SH-4473 + SH-4476 share a route segment." },
  { id: 3, level: "danger", text: "Route blockage reported near Nashik — 3 shipments may be affected." },
];

const initialCostTrends = [
  { month: "Mar", cost: 412000, savings: 38000 },
  { month: "Apr", cost: 398000, savings: 46000 },
  { month: "May", cost: 405000, savings: 51000 },
  { month: "Jun", cost: 376000, savings: 64000 },
  { month: "Jul", cost: 361000, savings: 79000 },
  { month: "Aug", cost: 344000, savings: 96000 },
];

const initialUtilization = [
  { name: "Utilized", value: 74 },
  { name: "Idle", value: 16 },
  { name: "Empty return", value: 10 },
];

const initialDelaysByRegion = [
  { region: "Vadodara", delays: 3 },
  { region: "Surat", delays: 7 },
  { region: "Ahmedabad", delays: 2 },
  { region: "Mumbai", delays: 5 },
  { region: "Pune", delays: 4 },
];

const initialDetentions = [
  { warehouse: "Sanand Factory", avgDockTime: 4.5, accruedCost: 38000, status: "critical", capacity: 78, lat: 22.98, lng: 72.38 },
  { warehouse: "Bhiwandi Hub", avgDockTime: 5.2, accruedCost: 45000, status: "critical", capacity: 85, lat: 19.28, lng: 73.04 },
  { warehouse: "Pune Depot", avgDockTime: 2.1, accruedCost: 12000, status: "normal", capacity: 45, lat: 18.52, lng: 73.85 },
  { warehouse: "Nagpur Center", avgDockTime: 1.8, accruedCost: 8000, status: "normal", capacity: 30, lat: 21.14, lng: 79.08 },
];

const initialCompliances = [
  { vehicleId: "T-101", driverName: "Raj Mehta", rcExpiry: "2027-05-12", pucExpiry: "2026-09-18", insuranceExpiry: "2026-11-20", fitnessExpiry: "2027-02-15", status: "Valid", driverContact: "+919876543210" },
  { vehicleId: "T-102", driverName: "Sanjay Rao", rcExpiry: "2028-02-14", pucExpiry: "2026-08-05", insuranceExpiry: "2026-10-10", fitnessExpiry: "2026-09-01", status: "Expired", driverContact: "+919876543211" },
  { vehicleId: "T-103", driverName: "Vikram Singh", rcExpiry: "2026-08-10", pucExpiry: "2026-07-20", insuranceExpiry: "2026-09-30", fitnessExpiry: "2026-12-05", status: "Expired", driverContact: "+919876543212" },
  { vehicleId: "T-104", driverName: "Farhan Ali", rcExpiry: "2029-01-25", pucExpiry: "2026-09-05", insuranceExpiry: "2026-12-15", fitnessExpiry: "2027-04-10", status: "Expiring Soon", driverContact: "+919876543213" },
  { vehicleId: "T-105", driverName: "Deepak Nair", rcExpiry: "2027-11-18", pucExpiry: "2026-12-02", insuranceExpiry: "2026-11-30", fitnessExpiry: "2027-01-20", status: "Valid", driverContact: "+919876543214" },
  { vehicleId: "T-106", driverName: "Aman Verma", rcExpiry: "2028-09-05", pucExpiry: "2026-10-15", insuranceExpiry: "2026-08-25", fitnessExpiry: "2026-09-10", status: "Expired", driverContact: "+919876543215" },
];

const initialTransporters = [
  {
    name: "Vardhman Freight",
    onTimeDelivery: 94,
    podCompliance: 97,
    tripAcceptance: 91,
    tier: "Gold",
    fleetSize: 42,
    successfulTrips: 540,
    bids: [
      { corridor: "Ahmedabad → Mumbai", rate: 14500, eta: "24h", vehicleType: "20ft Container" },
      { corridor: "Vadodara → Surat", rate: 6200, eta: "6h", vehicleType: "14ft Open Body" },
      { corridor: "Vadodara → Ahmedabad", rate: 4500, eta: "3h", vehicleType: "Pickup Truck" }
    ]
  },
  {
    name: "Gajraj Carriers",
    onTimeDelivery: 88,
    podCompliance: 92,
    tripAcceptance: 95,
    tier: "Silver",
    fleetSize: 28,
    successfulTrips: 310,
    bids: [
      { corridor: "Ahmedabad → Mumbai", rate: 13800, eta: "26h", vehicleType: "32ft Multi-Axle" },
      { corridor: "Surat → Pune", rate: 9800, eta: "12h", vehicleType: "20ft Container" }
    ]
  },
  {
    name: "Speedage Logistics",
    onTimeDelivery: 96,
    podCompliance: 98,
    tripAcceptance: 89,
    tier: "Gold",
    fleetSize: 65,
    successfulTrips: 890,
    bids: [
      { corridor: "Ahmedabad → Mumbai", rate: 15200, eta: "20h", vehicleType: "32ft Single Axle" },
      { corridor: "Mumbai → Pune", rate: 5500, eta: "4h", vehicleType: "14ft Closed Container" }
    ]
  },
  {
    name: "Cheetah Roadlines",
    onTimeDelivery: 82,
    podCompliance: 85,
    tripAcceptance: 80,
    tier: "Bronze",
    fleetSize: 15,
    successfulTrips: 140,
    bids: [
      { corridor: "Vadodara → Ahmedabad", rate: 4200, eta: "3h", vehicleType: "Pickup Truck" },
      { corridor: "Surat → Pune", rate: 9200, eta: "15h", vehicleType: "20ft Container" }
    ]
  }
];

const initialCustomers = [
  {
    customerName: "Reliance Retail Logistics",
    bodyTypePreference: "32ft Container",
    avgLoadSize: "15.5t",
    paymentTerms: "Net 30",
    loadingSlot: "08:00 - 12:00",
    requiredDocs: ["COA", "Weight slip", "Invoice copy"],
    activeShipments: 12,
    lifetimeSpend: 2450000
  },
  {
    customerName: "Tata Motors Parts",
    bodyTypePreference: "20ft Open Trailer",
    avgLoadSize: "8.2t",
    paymentTerms: "Net 45",
    loadingSlot: "14:00 - 18:00",
    requiredDocs: ["Lorry Receipt", "E-Way Bill"],
    activeShipments: 5,
    lifetimeSpend: 1380000
  },
  {
    customerName: "Adani Wilmar Ltd",
    bodyTypePreference: "Tanker / Flexitank",
    avgLoadSize: "22.0t",
    paymentTerms: "Net 15",
    loadingSlot: "06:00 - 10:00",
    requiredDocs: ["Quality Certificate", "COA"],
    activeShipments: 18,
    lifetimeSpend: 4890000
  },
  {
    customerName: "Nestle India Depot",
    bodyTypePreference: "32ft Container (Reefer)",
    avgLoadSize: "12.0t",
    paymentTerms: "Net 30",
    loadingSlot: "10:00 - 14:00",
    requiredDocs: ["Temp Log", "COA", "Weight slip"],
    activeShipments: 9,
    lifetimeSpend: 1980000
  }
];

export const seedDatabase = async () => {
  const isConnected = await connectDB();
  if (!isConnected) {
    console.log("[Seed] Skipping DB seed because MongoDB connection failed.");
    return false;
  }

  try {
    // Clear and reseed shipments to ensure our new fields are populated
    await Shipment.deleteMany({});
    await Shipment.insertMany(initialShipments);
    console.log("[Seed] Seeded Shipments collection (with new fields).");

    const statsCount = await Stats.countDocuments();
    if (statsCount === 0) {
      await Stats.create(initialStats);
      console.log("[Seed] Seeded Stats collection.");
    }

    const vehicleCount = await Vehicle.countDocuments();
    if (vehicleCount === 0) {
      await Vehicle.insertMany(initialVehicles);
      console.log("[Seed] Seeded Vehicles collection.");
    }

    const alertCount = await Alert.countDocuments();
    if (alertCount === 0) {
      await Alert.insertMany(initialAlerts);
      console.log("[Seed] Seeded Alerts collection.");
    }

    const costTrendCount = await CostTrend.countDocuments();
    if (costTrendCount === 0) {
      await CostTrend.insertMany(initialCostTrends);
      console.log("[Seed] Seeded CostTrends collection.");
    }

    const utilCount = await Utilization.countDocuments();
    if (utilCount === 0) {
      await Utilization.insertMany(initialUtilization);
      console.log("[Seed] Seeded Utilization collection.");
    }

    const delayCount = await DelayRegion.countDocuments();
    if (delayCount === 0) {
      await DelayRegion.insertMany(initialDelaysByRegion);
      console.log("[Seed] Seeded DelayRegions collection.");
    }

    // New Collections
    await Detention.deleteMany({});
    await Detention.insertMany(initialDetentions);
    console.log("[Seed] Seeded Detentions collection.");

    await Compliance.deleteMany({});
    await Compliance.insertMany(initialCompliances);
    console.log("[Seed] Seeded Compliances collection.");

    await Transporter.deleteMany({});
    await Transporter.insertMany(initialTransporters);
    console.log("[Seed] Seeded Transporters collection.");

    await Customer.deleteMany({});
    await Customer.insertMany(initialCustomers);
    console.log("[Seed] Seeded Customers collection.");

    const userCount = await User.countDocuments();
    if (userCount === 0) {
      const adminPassword = await bcrypt.hash("admin123", 10);
      const logisticPassword = await bcrypt.hash("logistic123", 10);
      const userPassword = await bcrypt.hash("user123", 10);

      await User.insertMany([
        { name: "System Admin", email: "admin@logitwin.com", password: adminPassword, role: "admin", status: "approved" },
        { name: "Primary Logistic Partner", email: "logistic@logitwin.com", password: logisticPassword, role: "logistic", status: "approved" },
        { name: "Regular Client User", email: "user@logitwin.com", password: userPassword, role: "user", status: "approved" }
      ]);
      console.log("[Seed] Seeded predefined Users collection.");
    }

    console.log("[Seed] Database seeding completed successfully.");
    return true;
  } catch (error) {
    console.error("[Seed] Error during seeding:", error);
    return false;
  }
};

if (process.argv[1]?.endsWith("seed.js")) {
  seedDatabase().then(() => mongoose.connection.close());
}
