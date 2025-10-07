import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const result = dotenv.config();

if (result.error) {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  dotenv.config({ path: path.resolve(__dirname, "../../.env") });
}

export default {
  port: process.env.PORT || 9000,
  mongoURI: process.env.MONGO_URI,  
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1d",
  nodeEnv: process.env.NODE_ENV || "development",
};
