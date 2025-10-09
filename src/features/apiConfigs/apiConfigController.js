// src/features/apiConfigs/apiConfigController.js
import mongoose from "mongoose";
import ApiConfig from "./apiConfigModel.js";

export const createApiConfig = async (req, res, next) => {
  try {
    const {
      name,
      endpoint,
      username,
      password,
      targetBranch, 
      pcc,
      is_primary,
      includedCarriers,
      excludedCarriers,
      status,
      priority,
      apiType,
    } = req.body;

    const newApiConfig = new ApiConfig({
      orgId: req.user.orgId,
      name,
      endpoint,
      username,
      password,
      targetBranch,
      pcc,
      is_primary,
      includedCarriers,
      excludedCarriers,
      status,
      priority,
      apiType,
    });

    await newApiConfig.save();

    res.status(201).json({
      success: true,
      message: "API Config created successfully",
      data: newApiConfig,
    });
  } catch (err) {
    console.error("Create API Config error:", err);
    next(err);
  }
};

// Get all API Configs
export const getApiConfigs = async (req, res, next) => {
  try {
    const orgId = new mongoose.Types.ObjectId(req.user.orgId);

    const apiConfigs = await ApiConfig.find({ orgId });

    res.json({
      success: true,
      count: apiConfigs.length,
      data: apiConfigs,
    });
  } catch (err) {
    console.error("Get API Configs error:", err);
    next(err);
  }
};

// Get single API Config by ID 
export const getApiConfigById = async (req, res, next) => {
  try {
    const orgId = new mongoose.Types.ObjectId(req.user.orgId);
    const apiConfigId = new mongoose.Types.ObjectId(req.params.id);

    const apiConfig = await ApiConfig.findOne({
      _id: apiConfigId,
      orgId,
    });

    if (!apiConfig) {
      return res
        .status(404)
        .json({ success: false, message: "API Config not found" });
    }

    res.json({ success: true, data: apiConfig });
  } catch (err) {
    console.error("Get API Config by ID error:", err);
    next(err);
  }
};

// Search API Configs
export const searchApiConfigs = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q || q.trim() === "") {
      return res
        .status(400)
        .json({ success: false, message: "Search query is required" });
    }

    const regex = new RegExp(q, "i");
    const orgId = new mongoose.Types.ObjectId(req.user.orgId);

    const apiConfigs = await ApiConfig.find({
      orgId,
      $or: [
        { name: regex },
        { endpoint: regex },
        { username: regex },
        { apiType: regex },
        { status: regex },
      ],
    });

    res.json({
      success: true,
      count: apiConfigs.length,
      data: apiConfigs,
    });
  } catch (err) {
    console.error("Search API Configs error:", err);
    next(err);
  }
};

export const updateApiConfig = async (req, res, next) => {
  try {
    const { id } = req.params;
    const orgId = new mongoose.Types.ObjectId(req.user.orgId);

    const existingConfig = await ApiConfig.findOne({
      _id: id,
      orgId,
    });

    if (!existingConfig) {
      return res
        .status(404)
        .json({ success: false, message: "API Config not found" });
    }


    const updateData = {
      name: req.body.name ?? existingConfig.name,
      endpoint: req.body.endpoint ?? existingConfig.endpoint,
      username: req.body.username ?? existingConfig.username,
      password: req.body.password ?? existingConfig.password,
      targetBranch: req.body.targetBranch ?? existingConfig.targetBranch,
      pcc: req.body.pcc ?? existingConfig.pcc,
      is_primary: req.body.is_primary ?? existingConfig.is_primary,
      includedCarriers: req.body.includedCarriers ?? existingConfig.includedCarriers,
      excludedCarriers: req.body.excludedCarriers ?? existingConfig.excludedCarriers,
      status: req.body.status ?? existingConfig.status,
      priority: req.body.priority ?? existingConfig.priority,
      apiType: req.body.apiType ?? existingConfig.apiType,
    };

    const updatedConfig = await ApiConfig.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: "API Config updated successfully",
      data: updatedConfig,
    });
  } catch (err) {
    console.error("Update API Config error:", err);
    next(err);
  }
};

