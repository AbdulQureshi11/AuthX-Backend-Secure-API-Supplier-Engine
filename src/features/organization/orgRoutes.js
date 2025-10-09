import express from "express";
import { protect } from "../../middlewares/authMiddleware.js";
import {
  updateOrganizationStatus,
  updateOrganization,
  deleteOrganization,
  getOrganization,  
} from "./orgController.js";
import { autoLogger } from "../../middlewares/logMiddleware.js";

const orgRouter = express.Router();

// Helper middleware: allow only main user
function onlyMain(req, res, next) {
  if (req.user.role !== "main") {
    return res.status(403).json({
      success: false,
      message: "Only main users can perform this action",
    });
  }
  next();
}

// Get Organization Info
orgRouter.get(
  "/:id",
  protect,
  autoLogger("GET_ORG", "Organization"),
  getOrganization
);

// Update Only Status
orgRouter.patch(
  "/:id/status",
  protect,
  onlyMain,
  autoLogger("UPDATE_ORG_STATUS", "Organization"),
  updateOrganizationStatus
);

// Full Update Organization
orgRouter.patch(
  "/:id/update",
  protect,
  onlyMain,
  autoLogger("UPDATE_ORG", "Organization"),
  updateOrganization
);

// Delete Organization
orgRouter.delete(
  "/:id/delete",
  protect,
  onlyMain,
  autoLogger("DELETE_ORG", "Organization"),
  deleteOrganization
);

export default orgRouter;
