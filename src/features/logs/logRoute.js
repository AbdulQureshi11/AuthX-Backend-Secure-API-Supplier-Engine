// src/features/logs/logRouter.js
import express from "express";
import { protect } from "../../middlewares/authMiddleware.js";
import { getLogs, getLogById } from "./logController.js";
import { autoLogger } from "../../middlewares/logMiddleware.js";
import { requireRole } from "../../middlewares/roleMiddleware.js";

const logRouter = express.Router();

// Protect all log routes
logRouter.use(protect);

// Only MAIN users can access logs
logRouter.get(
  "/get",
  requireRole("main"),
  autoLogger("GET_LOGS", "Log"),
  getLogs
);

logRouter.get(
  "/:id",
  requireRole("main"),
  autoLogger("GET_SINGLE_LOG", "Log"),
  getLogById
);

export default logRouter;
