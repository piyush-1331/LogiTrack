import mongoose from "mongoose";

const alertSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true },
    level: { type: String, enum: ["warning", "success", "danger", "info"], default: "info" },
    text: { type: String, required: true },
  },
  { timestamps: true, collection: "alerts" }
);

export default mongoose.model("Alert", alertSchema);
