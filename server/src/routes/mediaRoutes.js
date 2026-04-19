import express from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { getRemoteImage } from "../controllers/mediaController.js";

const router = express.Router();

router.get("/image", asyncHandler(getRemoteImage));

export default router;
