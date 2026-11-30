
import express from "express";

import {
  getMyProfile,
  updateMyProfile,
  changeMyPassword,
  getAllUsers,
  getUserById,
  createUser,
  updateUserStatus,
  deleteUser,
} from "../controllers/userController.js";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// =====================================
// LOGGED-IN USER / ADMIN PROFILE
// =====================================
router.get("/profile", protect, getMyProfile);
router.put("/profile", protect, updateMyProfile);
router.put("/change-password", protect, changeMyPassword);

// =====================================
// ADMIN: MANAGE CLIENT USERS
// =====================================
router.get("/", protect, adminOnly, getAllUsers);
router.post("/", protect, adminOnly, createUser);
router.get("/:id", protect, adminOnly, getUserById);
router.patch("/:id/status", protect, adminOnly, updateUserStatus);
router.delete("/:id", protect, adminOnly, deleteUser);

export default router;
