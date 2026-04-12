export function scoreSong(song, preference) {
  const favoriteGenres = Array.isArray(preference.favoriteGenres)
    ? preference.favoriteGenres
    : [];
  const recentTrackIds = Array.isArray(preference.recentTrackIds)
    ? preference.recentTrackIds
    : [];
  const favoriteSongs = Array.isArray(preference.favoriteSongs) ? preference.favoriteSongs : [];
  const recentSongs = Array.isArray(preference.recentSongs) ? preference.recentSongs : [];
  const currentMood = preference.currentMood || "focus";
  const energyTarget = Number.isFinite(preference.energyTarget)
    ? preference.energyTarget
    : 60;
  const affinityArtists = [...favoriteSongs, ...recentSongs]
    .flatMap((item) => item.artist.split(","))
    .map((name) => name.trim().toLowerCase());

  let score = 0;

  if (song.mood === currentMood) {
    score += 28;
  }

  const matchedGenres = song.genres.filter((genre) =>
    favoriteGenres.map((item) => item.toLowerCase()).includes(genre.toLowerCase())
  );

  score += matchedGenres.length * 20;

  const energyDistance = Math.abs(song.energy - energyTarget);
  score += Math.max(0, 25 - energyDistance / 2);

  const artistMatches = song.artist
    .split(",")
    .map((name) => name.trim().toLowerCase())
    .filter((name) => affinityArtists.includes(name)).length;

  score += artistMatches * 16;

  if (recentTrackIds.includes(String(song._id))) {
    score -= 24;
  }

  return Math.round(score);
}

export function buildInsight(song, preference) {
  const favoriteGenres = Array.isArray(preference.favoriteGenres)
    ? preference.favoriteGenres
    : [];
  const currentMood = preference.currentMood || "focus";
  const energyTarget = Number.isFinite(preference.energyTarget)
    ? preference.energyTarget
    : 60;
  const favoriteSongs = Array.isArray(preference.favoriteSongs) ? preference.favoriteSongs : [];
  const recentSongs = Array.isArray(preference.recentSongs) ? preference.recentSongs : [];
  const affinityArtists = [...favoriteSongs, ...recentSongs]
    .flatMap((item) => item.artist.split(","))
    .map((name) => name.trim().toLowerCase());
  const genreMatch = song.genres.find((genre) =>
    favoriteGenres.map((item) => item.toLowerCase()).includes(genre.toLowerCase())
  );
  const artistMatch = song.artist
    .split(",")
    .map((name) => name.trim().toLowerCase())
    .find((name) => affinityArtists.includes(name));

  if (song.mood === currentMood && genreMatch) {
    return `Matches your ${currentMood} mood and your love for ${genreMatch}.`;
  }

  if (artistMatch) {
    return `Keeps your current streak going with more from artists you already play often.`;
  }

  if (song.mood === currentMood) {
    return `Fits your ${currentMood} mood for this part of the day.`;
  }

  if (genreMatch) {
    return `Leans into your taste for ${genreMatch}.`;
  }

  return `Energy level stays close to your current target of ${energyTarget}.`;
}

export function recommendSongs(songs, preference, limit = 4) {
  const recentTrackIds = Array.isArray(preference.recentTrackIds)
    ? preference.recentTrackIds.map(String)
    : [];
  const favoriteGenres = Array.isArray(preference.favoriteGenres)
    ? preference.favoriteGenres
    : [];
  const favoriteSongs = Array.isArray(preference.favoriteSongs) ? preference.favoriteSongs : [];
  const recentSongs = Array.isArray(preference.recentSongs) ? preference.recentSongs : [];
  const normalizedPreference = {
    currentMood: preference.currentMood || "focus",
    energyTarget: Number.isFinite(preference.energyTarget) ? preference.energyTarget : 60,
    favoriteGenres,
    recentTrackIds,
    favoriteSongs,
    recentSongs
  };

  const uniqueSongs = songs.filter(
    (song, index, collection) =>
      collection.findIndex((candidate) => candidate._id === song._id) === index
  );

  return uniqueSongs
    .map((song) => ({
      ...song,
      recommendationScore: scoreSong(song, normalizedPreference),
      insight: buildInsight(song, normalizedPreference)
    }))
    .sort((a, b) => b.recommendationScore - a.recommendationScore)
    .slice(0, limit);
}
