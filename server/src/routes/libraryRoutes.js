import express from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { protect } from "../middleware/authMiddleware.js";
import {
  addFavoriteSong,
  addPlaylistSong,
  addRecentSong,
  getOverview,
  removeFavoriteSong,
  removePlaylistSong
} from "../controllers/libraryController.js";

const router = express.Router();

router.use(protect);
router.get("/overview", asyncHandler(getOverview));
router.post("/recent", asyncHandler(addRecentSong));
router.post("/playlist", asyncHandler(addPlaylistSong));
router.delete("/playlist/:songId", asyncHandler(removePlaylistSong));
router.post("/favorite", asyncHandler(addFavoriteSong));
router.delete("/favorite/:songId", asyncHandler(removeFavoriteSong));

export default router;
