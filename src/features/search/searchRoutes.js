// src/features/search/searchRouter.js
import express from "express";
import { protect } from "../../middlewares/authMiddleware.js";
import { search } from "./searchController.js";
import { autoLogger } from "../../middlewares/logMiddleware.js";

const searchRouter = express.Router();

searchRouter.use(protect);

// Search route (main + sub with RBAC inside controller)
searchRouter.get(
  "/",
  autoLogger("SEARCH", "Search"),
  search
);

export default searchRouter;
