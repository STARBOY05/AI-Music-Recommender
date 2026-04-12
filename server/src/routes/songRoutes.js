import express from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import {
  getArtist,
  getSongById,
  getSongs,
  searchMusic,
  getLyrics
} from "../controllers/songController.js";

const router = express.Router();

router.get("/artists/:id", asyncHandler(getArtist));
router.get("/search", asyncHandler(searchMusic));
router.get("/", asyncHandler(getSongs));
router.get("/:id", asyncHandler(getSongById));
router.get("/:id/lyrics", asyncHandler(getLyrics));

export default router;
