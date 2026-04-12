import { UserPreference } from "../models/UserPreference.js";
import {
  getTracksByIds,
  getTrendingTracks,
  searchTracks
} from "../services/jioSaavnService.js";
import { recommendSongs } from "../services/recommendationService.js";

const moodSeedTerms = {
  focus: ["soft songs", "bollywood focus", "lofi hindi"],
  calm: ["calm songs", "acoustic hindi", "peaceful songs"],
  happy: ["feel good songs", "happy bollywood", "dance hits"],
  study: ["study songs", "lofi bollywood", "soft instrumental"],
  hype: ["party songs", "dance hits", "workout songs"],
  relaxed: ["romantic songs", "easy listening", "unwind songs"],
  motivated: ["inspiring songs", "uplifting songs", "motivational songs"],
  soft: ["romantic songs", "love songs", "soft bollywood"]
};

function uniqueStrings(values = []) {
  return [...new Set(values.filter(Boolean))];
}

export async function getRecommendations(req, res) {
  const profile =
    (await UserPreference.findOne({ profileId: "default-user" })) ||
    (await UserPreference.create({ profileId: "default-user" }));

  const {
    favoriteGenres = profile.favoriteGenres,
    currentMood = profile.currentMood,
    energyTarget = profile.energyTarget
  } = req.body;

  profile.favoriteGenres = favoriteGenres;
  profile.currentMood = currentMood;
  profile.energyTarget = energyTarget;
  await profile.save();

  const [recentSongs, favoriteSongs] = await Promise.all([
    getTracksByIds(profile.recentTrackIds || []),
    getTracksByIds(profile.favoriteTrackIds || [])
  ]);

  const affinityArtists = uniqueStrings(
    [...recentSongs, ...favoriteSongs]
      .flatMap((song) => song.artist.split(","))
      .map((name) => name.trim())
      .slice(0, 6)
  );

  const searchSeeds = uniqueStrings([
    ...(moodSeedTerms[currentMood] || []),
    ...favoriteGenres,
    ...affinityArtists.slice(0, 3).map((artist) => `${artist} hits`),
    [currentMood, ...favoriteGenres].filter(Boolean).join(" ")
  ]);

  const resultSets = await Promise.all(
    searchSeeds.map(async (query) => {
      try {
        return await searchTracks(query);
      } catch {
        return [];
      }
    })
  );

  let songs = resultSets.flat();

  if (songs.length === 0) {
    songs = await getTrendingTracks(18);
  }

  const recommendations = recommendSongs(
    songs,
    {
      ...profile.toObject(),
      favoriteSongs,
      recentSongs
    },
    6
  );

  res.json({
    preferences: profile,
    recommendations
  });
}
