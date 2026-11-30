
import express from "express";

import {
  getSettings,
  updateSettings,
} from "../controllers/settingsController.js";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// =====================================
// GET ADMIN SETTINGS
// =====================================
router.get(
  "/",
  protect,
  adminOnly,
  getSettings
);

// =====================================
// UPDATE ADMIN SETTINGS
// =====================================
router.put(
  "/",
  protect,
  adminOnly,
  updateSettings
);

export default router;
