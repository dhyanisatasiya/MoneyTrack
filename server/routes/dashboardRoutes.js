
import express from "express";

import {
  getClientDashboard,
  getAdminDashboard,
} from "../controllers/dashboardController.js";

import {
  protect,
  userOnly,
  adminOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// =====================================
// CLIENT DASHBOARD
// =====================================
router.get(
  "/client",
  protect,
  userOnly,
  getClientDashboard
);

// =====================================
// ADMIN DASHBOARD
// =====================================
router.get(
  "/admin",
  protect,
  adminOnly,
  getAdminDashboard
);

export default router;
