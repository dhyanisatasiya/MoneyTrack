
import express from "express";

import {
  getAllCategories,
  addCategory,
  updateCategory,
  deleteCategory,
  getActiveCategories,
} from "../controllers/categoryController.js";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// CLIENT - ACTIVE CATEGORIES
router.get("/active", protect, getActiveCategories);

// ADMIN - ALL CATEGORIES
router.get("/admin/all", protect, adminOnly, getAllCategories);

// ADMIN - ADD CATEGORY
router.post("/", protect, adminOnly, addCategory);

// ADMIN - UPDATE CATEGORY
router.put("/:id", protect, adminOnly, updateCategory);

// ADMIN - DELETE CATEGORY
router.delete("/:id", protect, adminOnly, deleteCategory);

export default router;
