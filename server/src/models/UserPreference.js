import mongoose from "mongoose";

const userPreferenceSchema = new mongoose.Schema(
  {
    profileId: { type: String, required: true, unique: true, default: "default-user" },
    favoriteGenres: [{ type: String }],
    currentMood: { type: String, default: "focus" },
    energyTarget: { type: Number, min: 0, max: 100, default: 60 },
    recentTrackIds: [{ type: String }],
    playlistTrackIds: [{ type: String }],
    favoriteTrackIds: [{ type: String }]
  },
  { timestamps: true }
);

export const UserPreference = mongoose.model("UserPreference", userPreferenceSchema);
