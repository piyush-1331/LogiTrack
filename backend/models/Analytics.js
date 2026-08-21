import mongoose from "mongoose";

const costTrendSchema = new mongoose.Schema(
  {
    month: { type: String, required: true },
    cost: { type: Number, required: true },
    savings: { type: Number, required: true },
  },
  { collection: "costtrends" }
);

const utilizationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    value: { type: Number, required: true },
  },
  { collection: "utilizations" }
);

const delayRegionSchema = new mongoose.Schema(
  {
    region: { type: String, required: true },
    delays: { type: Number, required: true },
  },
  { collection: "delayregions" }
);

export const CostTrend = mongoose.model("CostTrend", costTrendSchema);
export const Utilization = mongoose.model("Utilization", utilizationSchema);
export const DelayRegion = mongoose.model("DelayRegion", delayRegionSchema);
