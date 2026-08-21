import mongoose from "mongoose";

const statsSchema = new mongoose.Schema(
  {
    activeVehicles: { type: Number, default: 0 },
    activeShipments: { type: Number, default: 0 },
    delayedShipments: { type: Number, default: 0 },
    emptyTrips: { type: Number, default: 0 },
    costSavings: { type: Number, default: 0 },
  },
  { timestamps: true, collection: "stats" }
);

export default mongoose.model("Stats", statsSchema);
