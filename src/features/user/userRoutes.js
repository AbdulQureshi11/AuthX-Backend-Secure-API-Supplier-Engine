// src/features/user/userRouter.js
import express from "express";
import { protect } from "../../middlewares/authMiddleware.js";
import { autoLogger } from "../../middlewares/logMiddleware.js";
import {
  registerUser,
  loginUser,
  addSubUser,
  getUsers,
  updateUserStatus,
  updateSubUser,
  deleteSubUser,
} from "./userController.js";

// middleware: allow only main user
const onlyMain = (req, res, next) => {
  if (req.user?.role !== "main") {
    return res.status(403).json({ success: false, message: "Only main users can perform this action" });
  }
  next();
};

const router = express.Router();

// Public Routes
router.post("/register", autoLogger("REGISTER", "User"), registerUser);
router.post("/login", autoLogger("LOGIN", "User"), loginUser);

// Protected Routes
router.post("/add-sub-user", protect, onlyMain, autoLogger("ADD_SUB_USER", "User"), addSubUser);
router.get("/", protect, autoLogger("GET_USERS", "User"), getUsers);
router.patch("/:id/status", protect, onlyMain, autoLogger("UPDATE_USER_STATUS", "User"), updateUserStatus);

// Sub-user management (only main user)
router.patch("/sub-user/:id", protect, onlyMain, autoLogger("UPDATE_SUB_USER", "User"), updateSubUser);
router.delete("/sub-user/:id", protect, onlyMain, autoLogger("DELETE_SUB_USER", "User"), deleteSubUser);

export default router;
