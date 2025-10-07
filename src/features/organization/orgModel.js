import mongoose from 'mongoose';

const orgSchema = new mongoose.Schema({
  name: { type: String, required: true },
  active: { type: Boolean, default: true },
  maintenanceMode: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.model('Organization', orgSchema);