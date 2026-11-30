
import express from "express";

import {
  getSavings,
  addSaving,
  updateSaving,
  deleteSaving,
  getSavingsTransactions,
  addSavingTransaction,
  deleteSavingTransaction,
} from "../controllers/savingController.js";

import {
  protect,
  userOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// =====================================
// SAVINGS GOALS
// =====================================

// Get all goals
router.get("/my", protect, userOnly, getSavings);

// Create goal
router.post("/", protect, userOnly, addSaving);

// Update goal
router.put("/:id", protect, userOnly, updateSaving);

// Delete goal
router.delete("/:id", protect, userOnly, deleteSaving);

// =====================================
// SAVINGS TRANSACTIONS
// =====================================

// Get all contributions
router.get(
  "/transactions/my",
  protect,
  userOnly,
  getSavingsTransactions
);

// Add contribution
router.post(
  "/transactions",
  protect,
  userOnly,
  addSavingTransaction
);

// Delete contribution
router.delete(
  "/transactions/:id",
  protect,
  userOnly,
  deleteSavingTransaction
);

export default router;
