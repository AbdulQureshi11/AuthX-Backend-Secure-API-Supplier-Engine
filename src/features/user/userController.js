// src/features/user/userController.js
import bcrypt from "bcrypt";
import jwtHelper from "../../utils/jwtHelper.js";
import User from "./userModel.js";
import Organization from "../organization/orgModel.js";

// REGISTER MAIN USER
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, orgName } = req.body;
    if (!name || !email || !password || !orgName) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    // Create Org if not exists
    let organization = await Organization.findOne({ name: orgName });
    if (!organization) {
      organization = await Organization.create({ name: orgName, active: true });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase(), organization: organization._id });
    if (existingUser) {
      return res.status(409).json({ success: false, message: "Email already registered in this organization" });
    }

    // Only 1 main user per org
    const existingMainUser = await User.findOne({ organization: organization._id, role: "main" });
    if (existingMainUser) {
      return res.status(400).json({ success: false, message: "Main user already exists for this organization" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: "main",
      organization: organization._id,
      status: "active",
    });

    const token = jwtHelper.generateToken({
      userId: user._id,
      orgId: organization._id,
      role: user.role,
    });

    res.status(201).json({
      success: true,
      message: "Main user registered successfully",
      user: { _id: user._id, name: user.name, email: user.email, role: user.role, status: user.status },
      token,
    });
  } catch (err) {
    console.error("registerUser error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// LOGIN
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: "Email and password required" });

    const user = await User.findOne({ email: email.toLowerCase() }).populate("organization");
    if (!user) return res.status(401).json({ success: false, message: "Invalid credentials" });

    if (user.status !== "active") return res.status(403).json({ success: false, message: "User inactive" });

    if (user.role === "sub") {
      if (!user.organization.active) return res.status(403).json({ success: false, message: "Organization inactive" });
      if (user.organization.maintenanceMode) return res.status(503).json({ success: false, message: "Organization under maintenance" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ success: false, message: "Invalid credentials" });

    const token = jwtHelper.generateToken({
      userId: user._id,
      orgId: user.organization._id,
      role: user.role,
    });

    res.json({
      success: true,
      message: "Login successful",
      user: { _id: user._id, name: user.name, email: user.email, role: user.role, status: user.status },
      token,
    });
  } catch (err) {
    console.error("loginUser error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// ADD SUB-USER
export const addSubUser = async (req, res) => {
  try {
    const org = await Organization.findById(req.user.orgId);
    if (!org) return res.status(404).json({ success: false, message: "Organization not found" });
    if (!org.active) return res.status(403).json({ success: false, message: "Organization is inactive. Cannot add sub-users." });
    if (org.maintenanceMode) return res.status(503).json({ success: false, message: "Organization under maintenance. Cannot add sub-users." });

    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ success: false, message: "All fields are required" });

    const existing = await User.findOne({
      email: email.toLowerCase(),
      organization: req.user.orgId,
    });
    if (existing) return res.status(409).json({ success: false, message: "Email already registered in this organization" });

    const hashed = await bcrypt.hash(password, 10);

    const subUser = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashed,
      role: "sub",
      organization: req.user.orgId,
      status: "active",
    });

    res.status(201).json({
      success: true,
      message: "Sub-user created successfully",
      subUser: { _id: subUser._id, name: subUser.name, email: subUser.email, role: subUser.role, status: subUser.status },
    });
  } catch (err) {
    console.error("addSubUser error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// UPDATE SUB-USER
export const updateSubUser = async (req, res) => {
  try {
    const org = await Organization.findById(req.user.orgId);
    if (!org) return res.status(404).json({ success: false, message: "Organization not found" });
    if (!org.active) return res.status(403).json({ success: false, message: "Organization inactive" });
    if (org.maintenanceMode) return res.status(503).json({ success: false, message: "Organization under maintenance" });

    const { id } = req.params;
    const { name, email, password, status } = req.body;

    const updateData = {};
    if (name) updateData.name = name;
    if (status && ["active", "inactive"].includes(status)) updateData.status = status;
    if (password) updateData.password = await bcrypt.hash(password, 10);

    if (email) {
      const lowerEmail = email.toLowerCase();
      const exists = await User.findOne({
        email: lowerEmail,
        organization: req.user.orgId,
        _id: { $ne: id },
      });
      if (exists) return res.status(409).json({ success: false, message: "Email already exists in this organization" });
      updateData.email = lowerEmail;
    }

    const subUser = await User.findOneAndUpdate(
      { _id: id, organization: req.user.orgId, role: "sub" },
      updateData,
      { new: true }
    ).select("-password");

    if (!subUser) return res.status(404).json({ success: false, message: "Sub-user not found in this organization" });

    res.json({ success: true, message: "Sub-user updated successfully", subUser });
  } catch (err) {
    console.error("updateSubUser error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE SUB-USER
export const deleteSubUser = async (req, res) => {
  try {
    const org = await Organization.findById(req.user.orgId);
    if (!org) return res.status(404).json({ success: false, message: "Organization not found" });
    if (!org.active) return res.status(403).json({ success: false, message: "Organization inactive" });
    if (org.maintenanceMode) return res.status(503).json({ success: false, message: "Organization under maintenance" });

    const { id } = req.params;
    const subUser = await User.findOneAndDelete({
      _id: id,
      organization: req.user.orgId,
      role: "sub",
    });

    if (!subUser) return res.status(404).json({ success: false, message: "Sub-user not found in this organization" });

    res.json({ success: true, message: "Sub-user deleted successfully", subUser });
  } catch (err) {
    console.error("deleteSubUser error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET USERS
export const getUsers = async (req, res) => {
  try {
    const org = await Organization.findById(req.user.orgId);
    if (!org) return res.status(404).json({ success: false, message: "Organization not found" });
    if (!org.active) return res.status(403).json({ success: false, message: "Organization inactive" });
    if (org.maintenanceMode) return res.status(503).json({ success: false, message: "Organization under maintenance" });

    let query = { organization: req.user.orgId };
    if (req.user.role !== "main") query.status = "active";

    const users = await User.find(query).select("-password");
    res.json({ success: true, count: users.length, users });
  } catch (err) {
    console.error("getUsers error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// UPDATE USER STATUS
export const updateUserStatus = async (req, res) => {
  try {
    const org = await Organization.findById(req.user.orgId);
    if (!org) return res.status(404).json({ success: false, message: "Organization not found" });
    if (!org.active) return res.status(403).json({ success: false, message: "Organization inactive" });
    if (org.maintenanceMode) return res.status(503).json({ success: false, message: "Organization under maintenance" });

    const { id } = req.params;
    const { status } = req.body;
    if (!["active", "inactive"].includes(status))
      return res.status(400).json({ success: false, message: "Invalid status" });

    const user = await User.findOneAndUpdate(
      { _id: id, organization: req.user.orgId },
      { status },
      { new: true }
    ).select("-password");

    if (!user) return res.status(404).json({ success: false, message: "User not found in this org" });

    res.json({ success: true, message: "User status updated", user });
  } catch (err) {
    console.error("updateUserStatus error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};
