import mongoose from "mongoose";

const detentionSchema = new mongoose.Schema(
  {
    warehouse: { type: String, required: true, unique: true },
    avgDockTime: { type: Number, required: true }, // hours
    accruedCost: { type: Number, required: true }, // in ₹
    status: { type: String, enum: ["critical", "normal"], default: "normal" },
    capacity: { type: Number, default: 0 },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  },
  { timestamps: true, collection: "detentions" }
);

export default mongoose.model("Detention", detentionSchema);
