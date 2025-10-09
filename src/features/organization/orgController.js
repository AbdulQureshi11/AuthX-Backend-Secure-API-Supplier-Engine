import Organization from "./orgModel.js";
import User from "../user/userModel.js";

//  Get Organization + Main User
export const getOrganization = async (req, res) => {
  try {
    const { id } = req.params;

    if (req.user.orgId.toString() !== id) {
      return res.status(403).json({
        success: false,
        message: "You can fetch only your own organization",
      });
    }

    // Get organization
    const org = await Organization.findById(id).lean();
    if (!org) {
      return res
        .status(404)
        .json({ success: false, message: "Organization not found" });
    }

    const mainUser = await User.findOne({
      organization: id,
      role: "main",
    }).lean();

    res.status(200).json({
      success: true,
      organization: {
        _id: org._id,
        name: org.name,
        address: org.address || "",
        active: org.active,
        maintenanceMode: org.maintenanceMode,
        mainUser: mainUser
          ? {
              _id: mainUser._id,
              name: mainUser.name || mainUser.email,
              email: mainUser.email,
            }
          : null,
      },
    });
  } catch (error) {
    console.error("getOrganization error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

//  Update Organization Status
export const updateOrganizationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { active, maintenanceMode } = req.body;

    if (req.user.orgId.toString() !== id) {
      return res.status(403).json({
        success: false,
        message: "You can update only your own organization",
      });
    }

    const updateData = {};
    if (active !== undefined) updateData.active = active;
    if (maintenanceMode !== undefined)
      updateData.maintenanceMode = maintenanceMode;

    const org = await Organization.findByIdAndUpdate(id, updateData, {
      new: true,
    });

    if (!org) {
      return res
        .status(404)
        .json({ success: false, message: "Organization not found" });
    }

    res.status(200).json({
      success: true,
      message: "Organization status updated successfully",
      organization: org,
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

    if (req.user.orgId.toString() !== id) {
      return res.status(403).json({
        success: false,
        message: "You can update only your own organization",
      });
    }

    const updateData = {};
    if (name) updateData.name = name;
    if (address !== undefined) updateData.address = address; 
    if (active !== undefined) updateData.active = active;
    if (maintenanceMode !== undefined)
      updateData.maintenanceMode = maintenanceMode;

    const org = await Organization.findByIdAndUpdate(id, updateData, {
      new: true,
    });

    if (!org) {
      return res
        .status(404)
        .json({ success: false, message: "Organization not found" });
    }

    res.status(200).json({
      success: true,
      message: "Organization updated successfully",
      organization: org,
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

    if (req.user.orgId.toString() !== id) {
      return res.status(403).json({
        success: false,
        message: "You can delete only your own organization",
      });
    }

    // delete users of this org
    await User.deleteMany({ organization: id });

    const org = await Organization.findByIdAndDelete(id);
    if (!org) {
      return res
        .status(404)
        .json({ success: false, message: "Organization not found" });
    }

    res.status(200).json({
      success: true,
      message: "Organization deleted successfully",
      organization: org,
    });
  } catch (error) {
    console.error("deleteOrganization error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};
