import mongoose from "mongoose";

const shipmentSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    source: { type: String, required: true },
    destination: { type: String, required: true },
    weight: { type: String, required: true },
    priority: { type: String, enum: ["Low", "Medium", "High", "Critical"], default: "Medium" },
    deadline: { type: String, required: true },
    vehicle: { type: String, default: "Unassigned" },
    status: { type: String, enum: ["on-time", "delayed", "unassigned", "waiting-for-loading", "in-transit", "action-required", "delivered"], default: "unassigned" },
    
    // POD Center fields
    podStatus: { type: String, enum: ["Pending", "Verification Required", "Verified", "Rejected"], default: "Pending" },
    podFile: { type: String, default: "" },
    receiverStampVerified: { type: Boolean, default: false },
    ocrWeight: { type: String, default: "" },
    ocrInvoiceNo: { type: String, default: "" },
    
    // Reconciliation fields
    erpCost: { type: Number, default: 0 },
    transporterBill: { type: Number, default: 0 },
    reconStatus: { type: String, enum: ["Reconciled", "Disputed", "Unprocessed"], default: "Unprocessed" },
    discrepancyReason: { type: String, default: "" }
  },
  { timestamps: true, collection: "shipments" }
);

export default mongoose.model("Shipment", shipmentSchema);
