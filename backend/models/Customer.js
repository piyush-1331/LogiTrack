import mongoose from "mongoose";

const customerSchema = new mongoose.Schema(
  {
    customerName: { type: String, required: true, unique: true },
    bodyTypePreference: { type: String, required: true },
    avgLoadSize: { type: String, required: true },
    paymentTerms: { type: String, required: true }, // e.g. Net 30
    loadingSlot: { type: String, required: true },
    requiredDocs: [{ type: String }],
    activeShipments: { type: Number, default: 0 },
    lifetimeSpend: { type: Number, default: 0 }
  },
  { timestamps: true, collection: "customers" }
);

export default mongoose.model("Customer", customerSchema);
