import mongoose from "mongoose";

const logSchema = new mongoose.Schema(
  {
    orgId: { type: mongoose.Schema.Types.ObjectId, ref: "Organization", required: false }, 
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: false },
    action: { type: String, required: true },
    entity: { type: String, required: true },
    entityId: { type: mongoose.Schema.Types.ObjectId, required: false },
    status: { type: String, enum: ["success", "failure"], default: "success" },
    message: { type: String },
    details: { type: Object },
  },
  { timestamps: true }
);

export default mongoose.model("Log", logSchema);
