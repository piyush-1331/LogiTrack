import mongoose from "mongoose";

const vehicleSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    driver: { type: String, required: true },
    status: { type: String, enum: ["moving", "delayed", "idle"], default: "idle" },
    route: { type: String, required: true },
    eta: { type: String, default: "—" },
    load: { type: Number, default: 0 },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
  },
  { timestamps: true, collection: "vehicles" }
);

export default mongoose.model("Vehicle", vehicleSchema);
