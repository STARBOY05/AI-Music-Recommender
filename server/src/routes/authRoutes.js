import express from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { protect } from "../middleware/authMiddleware.js";
import {
  getCurrentUser,
  login,
  logout,
  register
} from "../controllers/authController.js";

const router = express.Router();

router.post("/register", asyncHandler(register));
router.post("/login", asyncHandler(login));
router.get("/me", protect, asyncHandler(getCurrentUser));
router.post("/logout", protect, asyncHandler(logout));

export default router;
