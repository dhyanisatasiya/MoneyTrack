
import express from "express";

import {
  createBudget,
  getMyBudgets,
  getBudgetById,
  updateBudget,
  deleteBudget,
  getAllBudgets,
} from "../controllers/budgetController.js";

import {
  protect,
  adminOnly,
  userOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// CLIENT ROUTES

router.post("/", protect, userOnly, createBudget);

router.get("/my", protect, userOnly, getMyBudgets);

router.get("/my/:id", protect, userOnly, getBudgetById);

router.put("/my/:id", protect, userOnly, updateBudget);

router.delete("/my/:id", protect, userOnly, deleteBudget);

// ADMIN ROUTES

router.get("/admin/all", protect, adminOnly, getAllBudgets);

export default router;
