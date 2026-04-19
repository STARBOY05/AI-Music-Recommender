import { UserPreference } from "../models/UserPreference.js";

export async function ensureUserPreference(userId) {
  const existingProfile = await UserPreference.findOne({ user: userId });

  if (existingProfile) {
    return existingProfile;
  }

  return UserPreference.create({
    user: userId,
    favoriteGenres: ["indie", "pop", "lofi"],
    currentMood: "focus",
    energyTarget: 62,
    recentTrackIds: [],
    playlistTrackIds: [],
    favoriteTrackIds: []
  });
}
