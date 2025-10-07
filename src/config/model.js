import mongoose from "mongoose";
import config from "./config.js";

const connectDB = async () => {
  try {
    if (!config.mongoURI) {
      throw new Error("MONGO_URI is missing from environment variables");
    }

    await mongoose.connect(config.mongoURI); 

    console.log(`MongoDB connected: ${config.mongoURI}`);
  } catch (err) {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  }
};

export default connectDB;
