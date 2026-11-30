
import express from "express";

import {
  addTransaction,
  getMyTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
  getAllTransactions,
} from "../controllers/transactionController.js";

import {
  protect,
  adminOnly,
  userOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// ==========================================
// CLIENT TRANSACTION ROUTES
// ==========================================

// Add Transaction
router.post(
  "/",
  protect,
  userOnly,
  addTransaction
);

// Get My Transactions
router.get(
  "/my",
  protect,
  userOnly,
  getMyTransactions
);

// Get Single Transaction
router.get(
  "/my/:id",
  protect,
  userOnly,
  getTransactionById
);

// Update Transaction
router.put(
  "/my/:id",
  protect,
  userOnly,
  updateTransaction
);

// Delete Transaction
router.delete(
  "/my/:id",
  protect,
  userOnly,
  deleteTransaction
);

// ==========================================
// ADMIN TRANSACTION ROUTES
// ==========================================

// Get All Transactions
router.get(
  "/admin/all",
  protect,
  adminOnly,
  getAllTransactions
);

export default router;
