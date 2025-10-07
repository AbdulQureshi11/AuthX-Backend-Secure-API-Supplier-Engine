import mongoose from "mongoose";

const supplierSchema = new mongoose.Schema(
  {
    orgId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },
    name: { type: String, required: true },
    endpoint: { type: String, required: true },
    username: { type: String, required: true },
    password: { type: String, required: true },
    targetBranch: { type: String },
    pcc: { type: String },
    is_primary: { type: Boolean, default: false },
    includedCarriers: [{ type: String }],
    excludedCarriers: [{ type: String }],
    status: { type: String, enum: ["active", "inactive"], default: "active" },
    priority: { type: Number, default: 0 },
    apiType: { type: String, enum: ["sandbox", "production"], default: "sandbox" },
  },
  { timestamps: true }
);

const Supplier = mongoose.model("Supplier", supplierSchema);
export default Supplier;
