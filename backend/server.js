import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import { seedDatabase } from "./seed.js";
import apiRouter from "./routes/api.js";


const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// API Endpoints
app.use("/api", apiRouter);

// Root route with MongoDB Compass instructions
app.get("/", (req, res) => {
  res.json({
    app: "LogiTrack Logistics Backend API",
    status: "Running",
    mongoCompassInstructions: {
      connectionURI: process.env.MONGO_URI || "mongodb://localhost:27017/logitwin_db",
      databaseName: "logitwin_db",
      collections: ["stats", "vehicles", "shipments", "alerts", "costtrends", "utilizations", "delayregions"],
    },
    endpoints: [
      "/api/status",
      "/api/stats",
      "/api/vehicles",
      "/api/shipments",
      "/api/alerts",
      "/api/analytics",
      "/api/optimize",
      "/api/simulate",
    ],
  });
});

const startServer = () => {
  app.listen(PORT, () => {
    console.log(`\n==================================================`);
    console.log(`🚀 LogiTrack Backend running on http://localhost:${PORT}`);
    console.log(`📊 MongoDB Compass Connection URI: ${process.env.MONGO_URI || "mongodb://localhost:27017/logitwin_db"}`);
    console.log(`==================================================\n`);
  });

  // Connect DB and seed asynchronously in background
  connectDB().then((isConnected) => {
    if (isConnected) {
      seedDatabase();
    } else {
      console.log("[Server] Database standing by. Once MongoDB service is running, restart backend to sync.");
    }
  });
};

startServer();

