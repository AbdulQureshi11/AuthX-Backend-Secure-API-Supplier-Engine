// src/features/logs/logController.js
import LogService from "./logService.js";

// Get logs with filters
export const getLogs = async (req, res) => {
  try {
    const { orgId } = req.user;
    const { userId, entity, status, action, from, to } = req.query;
    const filters = { orgId };

    if (userId) filters.userId = userId;
    if (entity) filters.entity = entity;
    if (status) filters.status = status;
    if (action) filters.action = action;        
    if (from || to) {
      filters.createdAt = {};
      if (from) filters.createdAt.$gte = new Date(from);
      if (to) filters.createdAt.$lte = new Date(to);
    }

    const logs = await LogService.getLogsByFilters(filters);

    res.status(200).json({
      success: true,
      count: logs.length,
      filters,
      data: logs,
    });
  } catch (err) {
    console.error("getLogs error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get log by ID
export const getLogById = async (req, res) => {
  try {
    const { orgId } = req.user;

    const log = await LogService.getLogById(req.params.id, orgId);
    if (!log) {
      return res.status(404).json({
        success: false,
        message: "Log not found",
      });
    }

    res.status(200).json({ success: true, data: log });
  } catch (err) {
    console.error("getLogById error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};