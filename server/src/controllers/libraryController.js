import { UserPreference } from "../models/UserPreference.js";
import { getTracksByIds, searchTracks } from "../services/jioSaavnService.js";

async function getDefaultProfile() {
  return UserPreference.findOne({ profileId: "default-user" });
}

export async function getOverview(req, res) {
  const profile = await getDefaultProfile();
  const [songs, recentSongs, playlistSongs, favoriteSongs] = await Promise.all([
    searchTracks(req.query.q),
    getTracksByIds(profile.recentTrackIds),
    getTracksByIds(profile.playlistTrackIds),
    getTracksByIds(profile.favoriteTrackIds)
  ]);

  res.json({
    profile,
    stats: {
      totalSongs: songs.length,
      totalArtists: new Set(songs.map((song) => song.artist)).size,
      playlistCount: playlistSongs.length,
      favoriteCount: favoriteSongs.length
    },
    recentSongs,
    playlistSongs,
    favoriteSongs
  });
}

export async function addRecentSong(req, res) {
  const { songId } = req.body;
  const profile = await getDefaultProfile();
  const recentTrackIds = Array.isArray(profile.recentTrackIds) ? profile.recentTrackIds : [];

  if (!songId) {
    res.status(400);
    throw new Error("songId is required");
  }

  profile.recentTrackIds = [
    songId,
    ...recentTrackIds.map(String).filter((id) => id !== songId)
  ].slice(0, 8);

  await profile.save();
  res.json(profile);
}

export async function addPlaylistSong(req, res) {
  const { songId } = req.body;
  const profile = await getDefaultProfile();
  const playlistTrackIds = Array.isArray(profile.playlistTrackIds) ? profile.playlistTrackIds : [];
  profile.playlistTrackIds = playlistTrackIds;

  if (!songId) {
    res.status(400);
    throw new Error("songId is required");
  }

  if (!playlistTrackIds.map(String).includes(songId)) {
    profile.playlistTrackIds.push(songId);
    await profile.save();
  }

  res.json(profile);
}

export async function removePlaylistSong(req, res) {
  const profile = await getDefaultProfile();
  const songId = req.params.songId;
  const playlistTrackIds = Array.isArray(profile.playlistTrackIds) ? profile.playlistTrackIds : [];

  profile.playlistTrackIds = playlistTrackIds
    .map(String)
    .filter((id) => id !== songId);

  await profile.save();
  res.json(profile);
}

export async function addFavoriteSong(req, res) {
  const { songId } = req.body;
  const profile = await getDefaultProfile();
  const favoriteTrackIds = Array.isArray(profile.favoriteTrackIds) ? profile.favoriteTrackIds : [];
  profile.favoriteTrackIds = favoriteTrackIds;

  if (!songId) {
    res.status(400);
    throw new Error("songId is required");
  }

  if (!favoriteTrackIds.map(String).includes(songId)) {
    profile.favoriteTrackIds.push(songId);
    await profile.save();
  }

  res.json(profile);
}

export async function removeFavoriteSong(req, res) {
  const profile = await getDefaultProfile();
  const songId = req.params.songId;
  const favoriteTrackIds = Array.isArray(profile.favoriteTrackIds) ? profile.favoriteTrackIds : [];

  profile.favoriteTrackIds = favoriteTrackIds
    .map(String)
    .filter((id) => id !== songId);

  await profile.save();
  res.json(profile);
}
