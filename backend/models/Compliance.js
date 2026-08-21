import mongoose from "mongoose";

const complianceSchema = new mongoose.Schema(
  {
    vehicleId: { type: String, required: true, unique: true },
    driverName: { type: String, required: true },
    rcExpiry: { type: String, required: true },
    pucExpiry: { type: String, required: true },
    insuranceExpiry: { type: String, required: true },
    fitnessExpiry: { type: String, required: true },
    status: { type: String, enum: ["Valid", "Expired", "Expiring Soon"], default: "Valid" },
    driverContact: { type: String, required: true }
  },
  { timestamps: true, collection: "compliances" }
);

export default mongoose.model("Compliance", complianceSchema);
