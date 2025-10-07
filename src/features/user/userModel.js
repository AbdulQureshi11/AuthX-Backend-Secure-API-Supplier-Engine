import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true }, 
  password: { type: String, required: true },
  role: { type: String, enum: ["main", "sub"], required: true },
  status: { type: String, enum: ["active", "inactive"], default: "active" },
  organization: { type: mongoose.Schema.Types.ObjectId, ref: "Organization", required: true },
});


userSchema.index({ email: 1, organization: 1 }, { unique: true });

export default mongoose.model("User", userSchema);
