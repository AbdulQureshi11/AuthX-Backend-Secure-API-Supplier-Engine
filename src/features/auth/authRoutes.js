import express from "express";
import { login, register } from "./authController.js";
import { autoLogger } from "../../middlewares/logMiddleware.js";

const authRouter = express.Router();

authRouter.post(
  "/register",
  autoLogger("USER_REGISTER", "User"),
  register
);

authRouter.post(
  "/login",
  autoLogger("USER_LOGIN", "User"),
  login
);

export default authRouter;