import mongoose from "mongoose";
import dotenv from "dotenv";
import dns from "dns";

dotenv.config();

try {
  dns.setDefaultResultOrder("ipv4first");
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
} catch (e) {
  // fallback ignore
}

export const connectDB = async () => {


  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/logitwin_db", {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[MongoDB] Connected to database: ${conn.connection.name} on ${conn.connection.host}:${conn.connection.port}`);
    return true;
  } catch (error) {
    console.error(`[MongoDB] Connection Warning: ${error.message}`);
    console.log("[MongoDB] Tip: Ensure MongoDB service is running locally on port 27017 or update MONGO_URI in backend/.env for MongoDB Atlas.");
    return false;
  }
};
