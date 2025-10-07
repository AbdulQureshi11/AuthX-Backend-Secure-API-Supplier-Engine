import dotenv from "dotenv";
dotenv.config();

import express from "express";
import connectDB from "./config/model.js";

import authRoutes from "./features/auth/authRoutes.js";
import userRoutes from "./features/user/userRoutes.js";
import orgRoutes from "./features/organization/orgRoutes.js";
import supplierRouter from "./features/supplier/supplierRoutes.js";
import searchRouter from "./features/search/searchRoutes.js";
import externalrouter from "./features/external/externalRoute.js";
import apirouter from "./features/apiConfigs/apiConfigRoute.js";
import logRouter from "./features/logs/logRoute.js";
import cors from 'cors'

// Connect DB
connectDB();

const app = express();
app.use(express.json());

app.use(cors())

// Routes
app.use("/api/auth", authRoutes); 
app.use("/api/users", userRoutes);
app.use("/api/orgs", orgRoutes);
app.use("/api/suppliers", supplierRouter);
app.use("/api/search", searchRouter);
app.use("/api", externalrouter);
app.use("/api/config", apirouter);
app.use("/api/logs", logRouter)

// Health check route
app.get("/", (req, res) => {
  res.send("API Gateway is running");
});

const PORT = process.env.PORT || 9000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));