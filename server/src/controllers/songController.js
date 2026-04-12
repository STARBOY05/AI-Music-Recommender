import {
  getArtistById,
  getTracksByIds,
  searchCatalog,
  searchTracks,
  getLyrics as getLyricsService
} from "../services/jioSaavnService.js";

export async function getSongs(req, res) {
  const songs = await searchTracks(req.query.q);
  res.json(songs);
}

export async function searchMusic(req, res) {
  const results = await searchCatalog(req.query.q || "");
  res.json(results);
}

export async function getArtist(req, res) {
  const artist = await getArtistById(req.params.id);

  if (!artist) {
    res.status(404);
    throw new Error("Artist not found");
  }

  res.json(artist);
}

export async function getSongById(req, res) {
  const songs = await getTracksByIds([req.params.id]);
  const song = songs[0];

  if (!song) {
    res.status(404);
    throw new Error("Song not found");
  }

  res.json(song);
}

export async function getLyrics(req, res) {
  const lyrics = await getLyricsService(req.params.id);
  res.json(lyrics);
}
