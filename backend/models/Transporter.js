import mongoose from "mongoose";

const bidSchema = new mongoose.Schema({
  corridor: { type: String, required: true },
  rate: { type: Number, required: true }, // Rate in INR
  eta: { type: String, required: true },
  vehicleType: { type: String, required: true }
});

const transporterSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    onTimeDelivery: { type: Number, required: true }, // percentage
    podCompliance: { type: Number, required: true }, // percentage
    tripAcceptance: { type: Number, required: true }, // percentage
    tier: { type: String, enum: ["Gold", "Silver", "Bronze"], default: "Bronze" },
    fleetSize: { type: Number, default: 1 },
    successfulTrips: { type: Number, default: 0 },
    bids: [bidSchema]
  },
  { timestamps: true, collection: "transporters" }
);

export default mongoose.model("Transporter", transporterSchema);
