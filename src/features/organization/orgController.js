// src/features/organization/orgController.js
import Organization from "./orgModel.js";
import User from "../user/userModel.js";

//  Update Organization Status
export const updateOrganizationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { active, maintenanceMode } = req.body;

    // Ownership check
    if (req.user.orgId.toString() !== id) {
      return res.status(403).json({
        success: false,
        message: "You can update only your own organization",
      });
    }

    const updateData = {};
    if (active !== undefined) updateData.active = active;
    if (maintenanceMode !== undefined) updateData.maintenanceMode = maintenanceMode;

    const org = await Organization.findByIdAndUpdate(id, updateData, { new: true });
    if (!org) {
      return res.status(404).json({ success: false, message: "Organization not found" });
    }

    res.status(200).json({
      success: true,
      message: "Organization status updated successfully",
      organization: {
        _id: org._id,
        name: org.name,
        address: org.address,
        active: org.active,
        maintenanceMode: org.maintenanceMode,
      },
    });
  } catch (error) {
    console.error("updateOrganizationStatus error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

//  Full Update Organization
export const updateOrganization = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, address, active, maintenanceMode } = req.body;

    // Ownership check
    if (req.user.orgId.toString() !== id) {
      return res.status(403).json({
        success: false,
        message: "You can update only your own organization",
      });
    }

    const updateData = {};
    if (name) updateData.name = name;
    if (address) updateData.address = address;
    if (active !== undefined) updateData.active = active;
    if (maintenanceMode !== undefined) updateData.maintenanceMode = maintenanceMode;

    const org = await Organization.findByIdAndUpdate(id, updateData, { new: true });
    if (!org) {
      return res.status(404).json({ success: false, message: "Organization not found" });
    }

    res.status(200).json({
      success: true,
      message: "Organization updated successfully",
      organization: {
        _id: org._id,
        name: org.name,
        address: org.address,
        active: org.active,
        maintenanceMode: org.maintenanceMode,
      },
    });
  } catch (error) {
    console.error("updateOrganization error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

//  Delete Organization
export const deleteOrganization = async (req, res) => {
  try {
    const { id } = req.params;

    // Ownership check
    if (req.user.orgId.toString() !== id) {
      return res.status(403).json({
        success: false,
        message: "You can delete only your own organization",
      });
    }

    // Delete all users linked to this organization
    await User.deleteMany({ organization: id });

    // Delete organization
    const org = await Organization.findByIdAndDelete(id);
    if (!org) {
      return res.status(404).json({ success: false, message: "Organization not found" });
    }

    res.status(200).json({
      success: true,
      message: "Organization deleted successfully",
      organization: {
        _id: org._id,
        name: org.name,
        address: org.address,
        active: org.active,
        maintenanceMode: org.maintenanceMode,
      },
    });
  } catch (error) {
    console.error("deleteOrganization error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};
