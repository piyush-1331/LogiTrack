import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["admin", "logistic", "user"], required: true },
    status: { type: String, enum: ["pending", "approved"], default: "pending" },
    logisticProvider: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    phone: { type: String, default: "" },
  },
  { timestamps: true, collection: "users" }
);

export default mongoose.model("User", userSchema);
