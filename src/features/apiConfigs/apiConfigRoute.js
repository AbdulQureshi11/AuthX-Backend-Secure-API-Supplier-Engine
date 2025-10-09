// src/features/apiConfigs/apiConfigRoute.js
import express from "express";
import { protect } from "../../middlewares/authMiddleware.js";
import {
  createApiConfig,
  getApiConfigs,
  getApiConfigById,
  searchApiConfigs,
  updateApiConfig,
} from "./apiConfigController.js";
import { autoLogger } from "../../middlewares/logMiddleware.js";

const apirouter = express.Router();

// middleware: allow only main user
const onlyMain = (req, res, next) => {
  if (req.user?.role !== "main") {
    return res.status(403).json({
      success: false,
      message: "Only main users can perform this action",
    });
  }
  next();
};

// Protect all routes
apirouter.use(protect);

// Create new API Config
apirouter.post(
  "/create",
  onlyMain,
  autoLogger("CREATE_CONFIG", "Config"),
  createApiConfig
);

// Get all API Configs
apirouter.get(
  "/get",
  autoLogger("GET_CONFIGS", "Config"),
  getApiConfigs
);

// Get single API Config by ID
apirouter.get(
  "/:id",
  autoLogger("GET_CONFIG", "Config"),
  getApiConfigById
);

// Search configs
apirouter.get(
  "/search/q",
  autoLogger("SEARCH_CONFIGS", "Config"),
  searchApiConfigs
);

apirouter.put(
  "/update/:id",
  onlyMain,
  autoLogger("UPDATE_CONFIG", "Config"),
  updateApiConfig
);

export default apirouter;
