import bcrypt from "bcryptjs";
import User from "../user/userModel.js";
import Organization from "../organization/orgModel.js";
import jwtHelper from "../../utils/jwtHelper.js";

// REGISTER main user
export const register = async (req, res) => {
  try {
    const { name, email, password, orgName, address } = req.body;

    if (!name || !email || !password || !orgName) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser)
      return res.status(400).json({ message: "Email already registered" });

    let organization = await Organization.findOne({ name: orgName });
    if (!organization) {
      organization = await Organization.create({
        name: orgName,
        address: address || "",
      });
    } else {
      if (address) {
        organization.address = address;
        await organization.save();
      }
    }

    const existingMain = await User.findOne({
      organization: organization._id,
      role: "main",
    });
    if (existingMain) {
      return res
        .status(400)
        .json({ message: "Main user already exists for this organization" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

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
      message: "User registered successfully",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organization: {
          id: organization._id,
          name: organization.name,
          address: organization.address,
          active: organization.active,
          maintenanceMode: organization.maintenanceMode,
        },
      },
    });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ message: err.message });
  }
};

// LOGIN user
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res
        .status(400)
        .json({ message: "Email and password are required" });

    const user = await User.findOne({ email: email.toLowerCase() }).populate(
      "organization"
    );

    if (!user)
      return res.status(401).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(401).json({ message: "Invalid credentials" });

    if (user.role !== "main") {
      if (user.status !== "active")
        return res.status(403).json({ message: "User inactive" });
      if (!user.organization.active)
        return res.status(403).json({ message: "Organization inactive" });
      if (user.organization.maintenanceMode)
        return res
          .status(503)
          .json({ message: "Organization under maintenance" });
    } else {
      if (user.status !== "active")
        return res.status(403).json({ message: "Main user inactive" });
    }

    const token = jwtHelper.generateToken({
      userId: user._id,
      orgId: user.organization._id,
      role: user.role,
    });

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organization: {
          id: user.organization._id,
          name: user.organization.name,
          address: user.organization.address,
          active: user.organization.active,
          maintenanceMode: user.organization.maintenanceMode,
        },
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: err.message });
  }
};
