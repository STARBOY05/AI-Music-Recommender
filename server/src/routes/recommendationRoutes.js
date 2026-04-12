import express from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { getRecommendations } from "../controllers/recommendationController.js";

const router = express.Router();

router.post("/", asyncHandler(getRecommendations));

export default router;
