// src/middlewares/authMiddleware.js
import jwtHelper from "../utils/jwtHelper.js";
import User from "../features/user/userModel.js";
import Organization from "../features/organization/orgModel.js";

export const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  // Token missing
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const payload = jwtHelper.verifyToken(token); 
    
    // Fetch user
    const user = await User.findById(payload.userId).lean();
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    // Fetch organization
    const organization = await Organization.findById(payload.orgId).lean();
    if (!organization) {
      return res.status(401).json({ message: "Organization not found" });
    }

    // Sub-user restrictions
    if (user.role === "sub") {
      if (organization.active === false) {
        return res.status(403).json({ message: "Organization inactive" });
      }
      if (organization.maintenanceMode === true) {
        return res.status(503).json({ message: "Organization under maintenance" });
      }
    }

    // Attach safe user object to request
    req.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      orgId: organization._id, 
    };

    next();
  } catch (err) {
    console.error("Auth middleware error:", err.message);
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};
