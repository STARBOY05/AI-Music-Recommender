import { UserPreference } from "../models/UserPreference.js";

export async function ensureSeedData() {
  const defaultProfile = await UserPreference.findOne({ profileId: "default-user" });

  if (!defaultProfile) {
    await UserPreference.create({
      profileId: "default-user",
      favoriteGenres: ["indie", "pop", "lofi"],
      currentMood: "focus",
      energyTarget: 62,
      recentTrackIds: [],
      playlistTrackIds: [],
      favoriteTrackIds: []
    });
  }
}
