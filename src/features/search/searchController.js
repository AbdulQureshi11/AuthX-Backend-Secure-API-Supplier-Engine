// src/features/search/searchController.js
import mongoose from "mongoose";
import User from "../user/userModel.js";
import Supplier from "../supplier/supplierModel.js";
import ApiConfig from "../apiConfigs/apiConfigModel.js";

export async function search(req, res, next) {
  try {
    const { q } = req.query;
    if (!q || q.trim() === "") {
      return res.status(400).json({ success: false, message: "Search query is required" });
    }

    const regex = new RegExp(q, "i");
    const orgId = new mongoose.Types.ObjectId(req.user.orgId);

    let users = [];
    if (req.user.role === "main") {
      //  Only main can search users
      users = await User.find({
        organization: orgId,
        $or: [{ name: regex }, { email: regex }],
      }).select("-password");
    }

    // Both main + sub can search suppliers
    const suppliers = await Supplier.find({
      orgId,
      $or: [{ name: regex }, { endpoint: regex }, { username: regex }],
    });

    // Both main + sub can search API configs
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
      query: q,
      counts: {
        users: users.length,
        suppliers: suppliers.length,
        apiConfigs: apiConfigs.length,
      },
      results: {
        ...(req.user.role === "main" ? { users } : {}),
        suppliers,
        apiConfigs,
      },
    });
  } catch (err) {
    console.error("Search error:", err);
    next(err);
  }
}
