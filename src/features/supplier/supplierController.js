// src/features/supplier/supplierController.js
import SupplierService from "./supplierService.js";

// Create supplier (main only via middleware)
export const createSupplier = async (req, res) => {
  try {
    const { orgId } = req.user;
    const supplier = await SupplierService.createSupplier({
      ...req.body,
      orgId,
    });
    return res.status(201).json({ success: true, data: supplier });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message || "Invalid data" });
  }
};

// Get all suppliers (main + sub)
export const getSuppliers = async (req, res) => {
  try {
    const { orgId } = req.user;
    const suppliers = await SupplierService.getSuppliersByOrg(orgId);
    return res.status(200).json({ success: true, data: suppliers });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message || "Server error" });
  }
};

// Get single supplier by ID (main + sub)
export const getSupplier = async (req, res) => {
  try {
    const { orgId } = req.user;
    const supplier = await SupplierService.getSupplierById(req.params.id, orgId);
    if (!supplier) {
      return res.status(404).json({ success: false, message: "Supplier not found" });
    }
    return res.status(200).json({ success: true, data: supplier });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message || "Server error" });
  }
};

// Update supplier (main only via middleware)
export const updateSupplier = async (req, res) => {
  try {
    const { orgId } = req.user;
    const supplier = await SupplierService.updateSupplier(req.params.id, orgId, req.body);
    if (!supplier) {
      return res.status(404).json({ success: false, message: "Supplier not found" });
    }
    return res.status(200).json({ success: true, data: supplier });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message || "Update failed" });
  }
};

// Delete supplier (main only via middleware)
export const deleteSupplier = async (req, res) => {
  try {
    const { orgId } = req.user;
    const supplier = await SupplierService.deleteSupplier(req.params.id, orgId);
    if (!supplier) {
      return res.status(404).json({ success: false, message: "Supplier not found" });
    }
    return res.status(200).json({ success: true, message: "Supplier deleted successfully" });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message || "Server error" });
  }
};

// Call multiple suppliers (main + sub)
export const callSuppliers = async (req, res) => {
  try {
    const { orgId } = req.user;
    const results = await SupplierService.callSuppliers(orgId, req.body);
    return res.status(200).json({ success: true, results });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message || "Server error" });
  }
};
