import express from "express";
import mongoose from "mongoose";
import Stats from "../models/Stats.js";
import Vehicle from "../models/Vehicle.js";
import Shipment from "../models/Shipment.js";
import Alert from "../models/Alert.js";
import { CostTrend, Utilization, DelayRegion } from "../models/Analytics.js";
import User from "../models/User.js";
import Detention from "../models/Detention.js";
import Compliance from "../models/Compliance.js";
import Transporter from "../models/Transporter.js";
import Customer from "../models/Customer.js";
import bcrypt from "bcryptjs";
import { GoogleGenerativeAI } from "@google/generative-ai";


const router = express.Router();

// Helper to check DB connection state
const isDbConnected = () => mongoose.connection.readyState === 1;

// System Status & MongoDB Compass Info
router.get("/status", async (req, res) => {
  const connected = isDbConnected();
  res.json({
    status: "online",
    database: connected ? "connected" : "disconnected",
    dbName: connected ? mongoose.connection.name : null,
    host: connected ? `${mongoose.connection.host}:${mongoose.connection.port}` : null,
    compassUri: process.env.MONGO_URI || "mongodb://localhost:27017/logitwin_db",
  });
});

// GET Stats
router.get("/stats", async (req, res) => {
  try {
    if (isDbConnected()) {
      const stats = await Stats.findOne();
      if (stats) return res.json(stats);
    }
    // Fallback default
    res.json({
      activeVehicles: 24,
      activeShipments: 86,
      delayedShipments: 7,
      emptyTrips: 5,
      costSavings: 128400,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET Vehicles
router.get("/vehicles", async (req, res) => {
  try {
    if (isDbConnected()) {
      const vehicles = await Vehicle.find().sort({ id: 1 });
      if (vehicles && vehicles.length > 0) return res.json(vehicles);
    }
    res.json([
      { id: "T-101", driver: "Raj Mehta", status: "moving", route: "Vadodara → Ahmedabad", eta: "2h 10m", load: 82, lat: 22.31, lng: 73.19 },
      { id: "T-102", driver: "Sanjay Rao", status: "delayed", route: "Surat → Pune", eta: "4h 45m", load: 95, lat: 21.17, lng: 72.83 },
      { id: "T-103", driver: "Vikram Singh", status: "idle", route: "Depot — Vadodara", eta: "—", load: 0, lat: 22.30, lng: 73.18 },
      { id: "T-104", driver: "Farhan Ali", status: "moving", route: "Mumbai → Nashik", eta: "1h 25m", load: 61, lat: 19.20, lng: 73.10 },
      { id: "T-105", driver: "Deepak Nair", status: "moving", route: "Ahmedabad → Rajkot", eta: "3h 05m", load: 74, lat: 22.98, lng: 71.20 },
      { id: "T-106", driver: "Aman Verma", status: "idle", route: "Depot — Surat", eta: "—", load: 0, lat: 21.16, lng: 72.82 },
    ]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE Vehicle
router.put("/vehicles/:id", async (req, res) => {
  try {
    if (isDbConnected()) {
      const updated = await Vehicle.findOneAndUpdate({ id: req.params.id }, req.body, { new: true });
      if (updated) return res.json(updated);
    }
    res.json({ id: req.params.id, ...req.body });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET Shipments
router.get("/shipments", async (req, res) => {
  try {
    if (isDbConnected()) {
      const shipments = await Shipment.find().sort({ createdAt: -1 });
      if (shipments && shipments.length > 0) return res.json(shipments);
    }
    res.json([
      { id: "SH-4471", source: "Vadodara", destination: "Ahmedabad", weight: "1.2t", priority: "High", deadline: "Today, 6:00 PM", vehicle: "T-101", status: "on-time" },
      { id: "SH-4472", source: "Surat", destination: "Pune", weight: "2.4t", priority: "Critical", deadline: "Today, 4:30 PM", vehicle: "T-102", status: "delayed" },
      { id: "SH-4473", source: "Mumbai", destination: "Nashik", weight: "0.8t", priority: "Medium", deadline: "Tomorrow, 9:00 AM", vehicle: "T-104", status: "on-time" },
      { id: "SH-4474", source: "Ahmedabad", destination: "Rajkot", weight: "1.6t", priority: "High", deadline: "Today, 8:00 PM", vehicle: "T-105", status: "on-time" },
      { id: "SH-4475", source: "Vadodara", destination: "Indore", weight: "3.1t", priority: "Medium", deadline: "Tomorrow, 2:00 PM", vehicle: "Unassigned", status: "unassigned" },
    ]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST New Shipment
router.post("/shipments", async (req, res) => {
  try {
    const { source, destination, weight, priority, deadline } = req.body;
    const newId = req.body.id || `SH-${Math.floor(Math.random() * 9000) + 1000}`;
    const newShipment = {
      id: newId,
      source: source || "Vadodara",
      destination: destination || "Ahmedabad",
      weight: weight || "1.0t",
      priority: priority || "Medium",
      deadline: deadline || "Today, 6:00 PM",
      vehicle: "Unassigned",
      status: "unassigned",
    };

    if (isDbConnected()) {
      const created = await Shipment.create(newShipment);
      // Increment active shipments count in Stats if DB is connected
      await Stats.updateOne({}, { $inc: { activeShipments: 1 } });
      return res.status(201).json(created);
    }

    res.status(201).json(newShipment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET Alerts
router.get("/alerts", async (req, res) => {
  try {
    if (isDbConnected()) {
      const alerts = await Alert.find().sort({ id: 1 });
      if (alerts && alerts.length > 0) return res.json(alerts);
    }
    res.json([
      { id: 1, level: "warning", text: "T-102 is 45 min behind schedule on the Surat–Pune leg." },
      { id: 2, level: "success", text: "Consolidation opportunity found: SH-4473 + SH-4476 share a route segment." },
      { id: 3, level: "danger", text: "Route blockage reported near Nashik — 3 shipments may be affected." },
    ]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET Analytics Data
router.get("/analytics", async (req, res) => {
  try {
    let costTrend = [];
    let utilization = [];
    let delaysByRegion = [];

    if (isDbConnected()) {
      costTrend = await CostTrend.find();
      utilization = await Utilization.find();
      delaysByRegion = await DelayRegion.find();
    }

    if (!costTrend.length) {
      costTrend = [
        { month: "Mar", cost: 412000, savings: 38000 },
        { month: "Apr", cost: 398000, savings: 46000 },
        { month: "May", cost: 405000, savings: 51000 },
        { month: "Jun", cost: 376000, savings: 64000 },
        { month: "Jul", cost: 361000, savings: 79000 },
        { month: "Aug", cost: 344000, savings: 96000 },
      ];
    }

    if (!utilization.length) {
      utilization = [
        { name: "Utilized", value: 74 },
        { name: "Idle", value: 16 },
        { name: "Empty return", value: 10 },
      ];
    }

    if (!delaysByRegion.length) {
      delaysByRegion = [
        { region: "Vadodara", delays: 3 },
        { region: "Surat", delays: 7 },
        { region: "Ahmedabad", delays: 2 },
        { region: "Mumbai", delays: 5 },
        { region: "Pune", delays: 4 },
      ];
    }

    res.json({ costTrend, utilization, delaysByRegion });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST Optimizer
router.post("/optimize", (req, res) => {
  res.json({
    vehicle: "T-105",
    route: "Vadodara → Rajkot via NH48 (skip Ahmedabad bypass)",
    consolidation: "Merge SH-4475 with SH-4471 — shared 40km corridor",
    cost: { before: 18400, after: 13950 },
    eta: { before: "5h 40m", after: "4h 05m" },
  });
});

// POST Simulator
router.post("/simulate", (req, res) => {
  const { disruption, truck } = req.body;
  const truckId = truck || "T-102";
  res.json({
    disruptionType: disruption || "breakdown",
    affected: 11,
    reallocations: [
      { shipment: "SH-4472", from: truckId, to: "T-101", note: "Adds 25 min to T-101's route" },
      { shipment: "SH-4478", from: truckId, to: "T-104", note: "Within capacity, no delay" },
    ],
    newRoute: "Surat → Pune via alternate SH-53, avoiding blocked NH66 segment",
    newEta: "6h 15m (+1h 30m vs. original plan)",
  });
});

// ==========================================
// Operational Control Center Endpoints
// ==========================================

// GET Compliance
router.get("/compliance", async (req, res) => {
  try {
    if (isDbConnected()) {
      const list = await Compliance.find().sort({ vehicleId: 1 });
      if (list && list.length > 0) return res.json(list);
    }
    res.json([]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST Renew Compliance
router.post("/compliance/renew/:id", async (req, res) => {
  try {
    if (isDbConnected()) {
      const yearFromNow = new Date();
      yearFromNow.setFullYear(yearFromNow.getFullYear() + 1);
      const yearFromNowStr = yearFromNow.toISOString().split("T")[0];
      
      const updated = await Compliance.findOneAndUpdate(
        { vehicleId: req.params.id },
        { 
          rcExpiry: yearFromNowStr,
          pucExpiry: yearFromNowStr,
          insuranceExpiry: yearFromNowStr,
          fitnessExpiry: yearFromNowStr,
          status: "Valid"
        },
        { new: true }
      );
      if (updated) return res.json({ success: true, compliance: updated });
    }
    res.json({ success: true, message: `Mock renewal processed for ${req.params.id}` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST WhatsApp Warn Compliance
router.post("/compliance/warn/:id", async (req, res) => {
  try {
    if (isDbConnected()) {
      const record = await Compliance.findOne({ vehicleId: req.params.id });
      if (record) {
        return res.json({ success: true, message: `WhatsApp compliance warning dispatched to driver ${record.driverName} (${record.driverContact})` });
      }
    }
    res.json({ success: true, message: `WhatsApp compliance warning dispatched for vehicle ${req.params.id}` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET Detention & Demurrage Warehouses
router.get("/detention", async (req, res) => {
  try {
    if (isDbConnected()) {
      const list = await Detention.find().sort({ warehouse: 1 });
      if (list && list.length > 0) return res.json(list);
    }
    res.json([]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST Detention Gate Alert
router.post("/detention/alert", (req, res) => {
  const { warehouse } = req.body;
  res.json({ success: true, message: `Gate alert dispatched to accelerate loading at ${warehouse || "Facility"}` });
});

// POST Detention Debit Note
router.post("/detention/debit-note", (req, res) => {
  const { warehouse, amount } = req.body;
  res.json({ success: true, message: `Detention debit note of ₹${amount || 10000} generated for ${warehouse || "transporter"} and queued in ERP` });
});

// GET Customer Profiles
router.get("/customers", async (req, res) => {
  try {
    if (isDbConnected()) {
      const list = await Customer.find().sort({ customerName: 1 });
      if (list && list.length > 0) return res.json(list);
    }
    res.json([]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET Transporter List & Performance
router.get("/transporters", async (req, res) => {
  try {
    if (isDbConnected()) {
      const list = await Transporter.find().sort({ name: 1 });
      if (list && list.length > 0) return res.json(list);
    }
    res.json([]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET Transporter Match (AI corridor match)
router.get("/transporters/match", async (req, res) => {
  const { source, destination } = req.query;
  try {
    if (isDbConnected()) {
      const list = await Transporter.find();
      const results = [];
      const corridorQuery = `${source} → ${destination}`;
      list.forEach(t => {
        const matches = t.bids.filter(b => b.corridor.toLowerCase() === corridorQuery.toLowerCase() || b.corridor.toLowerCase().includes(source.toLowerCase()));
        matches.forEach(m => {
          results.push({
            transporter: t.name,
            onTimeDelivery: t.onTimeDelivery,
            podCompliance: t.podCompliance,
            tripAcceptance: t.tripAcceptance,
            tier: t.tier,
            successfulTrips: t.successfulTrips,
            bid: m
          });
        });
      });
      // Sort: tier (Gold > Silver > Bronze) and rate (lowest price first)
      const tierRank = { Gold: 3, Silver: 2, Bronze: 1 };
      results.sort((a, b) => {
        if (a.bid.rate !== b.bid.rate) return a.bid.rate - b.bid.rate;
        return (tierRank[b.tier] || 0) - (tierRank[a.tier] || 0);
      });
      return res.json(results);
    }
    res.json([]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT Verify/Reject/Upload POD
router.put("/shipments/pod/:id", async (req, res) => {
  const { podStatus, receiverStampVerified, ocrWeight, ocrInvoiceNo } = req.body;
  try {
    const updateData = { podStatus };
    if (receiverStampVerified !== undefined) updateData.receiverStampVerified = receiverStampVerified;
    if (ocrWeight !== undefined) updateData.ocrWeight = ocrWeight;
    if (ocrInvoiceNo !== undefined) updateData.ocrInvoiceNo = ocrInvoiceNo;

    // Automatically approve payment (reconcile) when POD is Verified!
    if (podStatus === "Verified") {
      updateData.reconStatus = "Reconciled";
    } else if (podStatus === "Rejected") {
      updateData.reconStatus = "Disputed";
    } else if (podStatus === "Verification Required") {
      updateData.reconStatus = "Unprocessed";
    }

    if (isDbConnected()) {
      const updated = await Shipment.findOneAndUpdate(
        { id: req.params.id },
        updateData,
        { new: true }
      );
      if (updated) return res.json(updated);
    }
    res.json({ 
      id: req.params.id, 
      podStatus, 
      receiverStampVerified, 
      ocrWeight, 
      ocrInvoiceNo, 
      reconStatus: podStatus === "Verified" ? "Reconciled" : (podStatus === "Rejected" ? "Disputed" : "Unprocessed") 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET Reconciliation Ledger
router.get("/reconciliation", async (req, res) => {
  try {
    if (isDbConnected()) {
      const list = await Shipment.find({ status: { $ne: "unassigned" } }).sort({ id: 1 });
      if (list && list.length > 0) return res.json(list);
    }
    res.json([]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================================
// Authentication & Approval Endpoints
// ==========================================

// Get all approved logistics (public register select list)
router.get("/auth/approved-logistics", async (req, res) => {
  try {
    if (!isDbConnected()) {
      return res.json([]);
    }
    const list = await User.find({ role: "logistic", status: "approved" }).select("name email").sort({ name: 1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Register User or Logistic Partner
router.post("/auth/register", async (req, res) => {
  try {
    const { name, email, password, role, logisticProvider, phone } = req.body;
    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: "All fields are required" });
    }

    if (!["logistic", "user"].includes(role)) {
      return res.status(400).json({ error: "Invalid role selected" });
    }

    if (role === "user" && !logisticProvider) {
      return res.status(400).json({ error: "Please select a Logistic Partner" });
    }

    if (!isDbConnected()) {
      return res.status(500).json({ error: "Database offline. Unable to register." });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ error: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role,
      status: "pending",
      logisticProvider: role === "user" ? logisticProvider : null,
      phone: phone || ""
    });

    res.status(201).json({
      success: true,
      message: "Registration successful. Pending approval.",
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        status: newUser.status
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login Check
router.post("/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    if (!isDbConnected()) {
      const demoUsers = {
        "admin@logitwin.com": { name: "System Admin (Demo)", role: "admin", pass: "admin123" },
        "logistic@logitwin.com": { name: "Primary Logistic Partner (Demo)", role: "logistic", pass: "logistic123" },
        "user@logitwin.com": { name: "Regular Client User (Demo)", role: "user", pass: "user123" }
      };

      const demo = demoUsers[email.toLowerCase()];
      if (demo && password === demo.pass) {
        return res.json({
          success: true,
          user: {
            id: `demo-${demo.role}`,
            name: demo.name,
            email: email.toLowerCase(),
            role: demo.role,
            status: "approved"
          }
        });
      }
      return res.status(500).json({ error: "Database offline. Incorrect local demo credentials." });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(400).json({ error: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: "Invalid email or password" });
    }

    if (user.status === "pending") {
      if (user.role === "logistic") {
        return res.status(403).json({ error: "Your registration is pending approval from the Admin." });
      } else if (user.role === "user") {
        return res.status(403).json({ error: "Your registration is pending approval from the Logistic Provider." });
      }
    }

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Logistics List (Admin view)
router.get("/admin/logistics", async (req, res) => {
  try {
    if (!isDbConnected()) {
      return res.json([]);
    }
    const logistics = await User.find({ role: "logistic" }).select("-password").sort({ createdAt: -1 });
    res.json(logistics);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Approve Logistic (Admin action)
router.post("/admin/approve-logistic/:id", async (req, res) => {
  try {
    if (!isDbConnected()) {
      return res.status(500).json({ error: "Database offline" });
    }
    const user = await User.findByIdAndUpdate(req.params.id, { status: "approved" }, { new: true }).select("-password");
    if (!user) {
      return res.status(404).json({ error: "Logistic provider not found" });
    }
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Users List (Logistic view)
router.get("/logistic/users", async (req, res) => {
  try {
    if (!isDbConnected()) {
      return res.json([]);
    }
    const { logisticProvider } = req.query;
    const filter = { role: "user" };
    if (logisticProvider) {
      filter.logisticProvider = logisticProvider;
    }
    const users = await User.find(filter).select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Approve User (Logistic action)
router.post("/logistic/approve-user/:id", async (req, res) => {
  try {
    if (!isDbConnected()) {
      return res.status(500).json({ error: "Database offline" });
    }
    const user = await User.findByIdAndUpdate(req.params.id, { status: "approved" }, { new: true }).select("-password");
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST Chat with Gemini
router.post("/chat", async (req, res) => {
  const { messages } = req.body;
  if (!messages || !messages.length) {
    return res.status(400).json({ error: "Messages array is required" });
  }

  try {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      return res.status(500).json({ error: "Gemini API Key is not configured." });
    }

    const genAI = new GoogleGenerativeAI(key);

    // Grab dynamic database telemetry context to feed the AI
    let dbContext = {};
    if (isDbConnected()) {
      const [vehiclesList, shipmentsList, alertsList, complianceList] = await Promise.all([
        Vehicle.find().lean(),
        Shipment.find().lean(),
        Alert.find().lean(),
        Compliance.find().lean()
      ]);
      dbContext = {
        vehicles: vehiclesList.map(v => ({ id: v.id, driver: v.driver, status: v.status, route: v.route, eta: v.eta, load: v.load, lat: v.lat, lng: v.lng })),
        shipments: shipmentsList.map(s => ({ id: s.id, source: s.source, destination: s.destination, weight: s.weight, priority: s.priority, deadline: s.deadline, vehicle: s.vehicle, status: s.status, podStatus: s.podStatus, reconStatus: s.reconStatus })),
        corridorAlerts: alertsList.map(a => a.text),
        vehicleCompliances: complianceList.map(c => ({ id: c.vehicleId, driver: c.driverName, status: c.status, rc: c.rcExpiry, insurance: c.insuranceExpiry, puc: c.pucExpiry, fitness: c.fitnessExpiry }))
      };
    } else {
      dbContext = { info: "Database is offline, using mock data mode." };
    }

    const systemPrompt = `You are LogiTrack Assistant, the smart digital twin AI operator of the LogiTrack Logistics Command Center.
Your purpose is to answer the query of the dispatcher using the live operational data.
Keep your answers brief, clear, and highly professional. Avoid rambling.
Translate technical jargon when relevant. Support responses in English and Hinglish (Hindi written in English alphabets) naturally as queried by the operator.

Here is the live operational telemetry context from the LogiTrack database:
${JSON.stringify(dbContext, null, 2)}`;

    const model = genAI.getGenerativeModel({ 
      model: "gemini-1.5-flash",
      systemInstruction: systemPrompt 
    });

    // Convert OpenAI style messages to Gemini style contents
    const contents = messages.map(m => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }]
    }));

    const result = await model.generateContent({
      contents: contents,
      generationConfig: {
        maxOutputTokens: 400,
        temperature: 0.7
      }
    });

    const responseText = result.response.text();
    res.json({ reply: responseText });
  } catch (err) {
    console.error("Gemini Error:", err);
    res.status(500).json({ error: err.message || "Failed to call Gemini Assistant." });
  }
});

export default router;
