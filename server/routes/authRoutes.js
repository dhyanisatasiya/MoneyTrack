
import express from "express";

import {
  registerUser,
  loginUser,
  getCurrentUser,
  logoutUser,
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// =====================================
// CLIENT REGISTRATION
// =====================================

router.post("/register", registerUser);

// =====================================
// COMMON LOGIN - CLIENT AND ADMIN
// =====================================

router.post("/login", loginUser);

// =====================================
// GET CURRENT LOGGED-IN USER
// =====================================

router.get("/me", protect, getCurrentUser);

// =====================================
// LOGOUT - CLIENT AND ADMIN
// =====================================

router.post("/logout", logoutUser);

export default router;
