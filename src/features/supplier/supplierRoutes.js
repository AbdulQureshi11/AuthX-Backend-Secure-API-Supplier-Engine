// src/features/supplier/supplierRoute.js
import express from "express";
import {
  createSupplier,
  getSuppliers,
  getSupplier,
  updateSupplier,
  deleteSupplier,
  callSuppliers,
} from "./supplierController.js";
import { protect } from "../../middlewares/authMiddleware.js";
import { autoLogger } from "../../middlewares/logMiddleware.js";

// middleware: allow only main user
const onlyMain = (req, res, next) => {
  if (req.user?.role !== "main") {
    return res.status(403).json({ success: false, message: "Only main users can perform this action" });
  }
  next();
};

const supplierRouter = express.Router();

// Protect all supplier routes
supplierRouter.use(protect);

// Create Supplier (main only)
supplierRouter.post(
  "/add",
  onlyMain,
  autoLogger("CREATE_SUPPLIER", "Supplier"),
  createSupplier
);

// Get all suppliers (main + sub)
supplierRouter.get(
  "/get",
  autoLogger("GET_SUPPLIERS", "Supplier"),
  getSuppliers
);

// Get single supplier by ID (main + sub)
supplierRouter.get(
  "/:id",
  autoLogger("GET_SUPPLIER", "Supplier"),
  getSupplier
);

// Update supplier (main only)
supplierRouter.put(
  "/:id",
  onlyMain,
  autoLogger("UPDATE_SUPPLIER", "Supplier"),
  updateSupplier
);

// Delete supplier (main only)
supplierRouter.delete(
  "/:id",
  onlyMain,
  autoLogger("DELETE_SUPPLIER", "Supplier"),
  deleteSupplier
);

// Call suppliers (main + sub)
supplierRouter.post(
  "/call",
  autoLogger("CALL_SUPPLIERS", "Supplier"),
  callSuppliers
);

export default supplierRouter;
