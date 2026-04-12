const JIOSAAVN_API_BASES = ["https://saavn.sumit.co/api"];

async function fetchFromJioSaavn(path) {
  let lastError;

  for (const baseUrl of JIOSAAVN_API_BASES) {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 20000);

      try {
        const response = await fetch(`${baseUrl}${path}`, {
          signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new Error(`JioSaavn API failed with ${response.status}`);
        }

        const payload = await response.json();
        return payload.data;
      } catch (error) {
        clearTimeout(timeoutId);
        lastError = error;
      }
    }
  }

  throw lastError || new Error("JioSaavn API is unavailable right now");
}

function normalizeText(value = "") {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanAlbumName(album = "") {
  // Remove surrounding quotes from album names and clean extra whitespace
  // Also decode HTML entities
  let cleaned = album.replace(/^["']|["']$/g, "").trim() || "Single";
  cleaned = cleaned.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
  return cleaned;
}

function cleanTextField(text = "") {
  // Remove surrounding quotes and clean extra whitespace
  // Also decode HTML entities
  let cleaned = text.replace(/^["']|["']$/g, "").trim();
  cleaned = cleaned.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
  return cleaned;
}

function splitTerms(value = "") {
  return normalizeText(value).split(" ").filter(Boolean);
}

function parseSearchIntent(query = "") {
  const trimmed = query.trim();
  const byMatch = trimmed.match(/(.+?)\s+by\s+(.+)/i);

  if (byMatch) {
    return {
      raw: trimmed,
      title: byMatch[1].trim(),
      artist: byMatch[2].trim()
    };
  }

  return {
    raw: trimmed,
    title: trimmed,
    artist: ""
  };
}

function dedupeById(items = []) {
  const seen = new Set();

  return items.filter((item) => {
    if (!item?._id || seen.has(item._id)) {
      return false;
    }

    seen.add(item._id);
    return true;
  });
}

function getBestImage(images = []) {
  return (
    images.find((image) => image.quality === "500x500")?.url ||
    images.find((image) => image.quality === "150x150")?.url ||
    images[0]?.url ||
    "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=800&q=80"
  );
}

function getBestAudio(downloads = []) {
  return (
    downloads.find((item) => item.quality === "320kbps")?.url ||
    downloads.find((item) => item.quality === "160kbps")?.url ||
    downloads.find((item) => item.quality === "96kbps")?.url ||
    downloads.find((item) => item.quality === "48kbps")?.url ||
    downloads[0]?.url ||
    ""
  );
}

function inferMood(track) {
  const joined = normalizeText(
    [track.name, track.album?.name, track.language, track.label].filter(Boolean).join(" ")
  );

  if (/(lofi|sad|acoustic|ghazal)/.test(joined)) return "calm";
  if (/(dance|party|club|remix)/.test(joined)) return "hype";
  if (/(romantic|love|saiyaara|kesariya|tum|dil)/.test(joined)) return "soft";
  if (/(devotional|bhajan|shlok)/.test(joined)) return "relaxed";
  return "focus";
}

function inferEnergy(track) {
  const joined = normalizeText(
    [track.name, track.album?.name, track.language, track.label].filter(Boolean).join(" ")
  );

  if (/(dance|party|remix|club)/.test(joined)) return 84;
  if (/(romantic|love|ballad)/.test(joined)) return 48;
  if (/(lofi|sad|acoustic)/.test(joined)) return 32;
  return 60;
}

function primaryArtistNames(track) {
  const artists = (
    track.artists?.primary?.map((artist) => artist.name).filter(Boolean) ||
    track.primaryArtists?.split(",").map((item) => item.trim()).filter(Boolean) ||
    []
  );
  
  return artists.map(name => cleanTextField(name));
}

function normalizeTrack(track) {
  const artists = primaryArtistNames(track).map(name => cleanTextField(name));

  return {
    _id: String(track.id),
    title: cleanTextField(track.name || track.title || "Unknown Song"),
    artist: artists.join(", ") || "Unknown Artist",
    album: cleanAlbumName(cleanTextField(track.album?.name) || cleanTextField(track.album)),
    coverUrl: getBestImage(track.image),
    audioUrl: getBestAudio(track.downloadUrl),
    duration: Number(track.duration) || 180,
    genres: [track.language, track.label].filter(Boolean).slice(0, 4),
    mood: inferMood(track),
    energy: inferEnergy(track),
    language: track.language || "Unknown",
    source: "jiosaavn"
  };
}

function normalizeArtist(artist, topSongs = []) {
  const bioText = Array.isArray(artist.bio)
    ? artist.bio.map((item) => item.text).filter(Boolean).join(" ")
    : "";

  return {
    _id: String(artist.id),
    name: cleanTextField(artist.name || artist.title || "Unknown Artist"),
    handle: normalizeText(cleanTextField(artist.name || artist.title || "")).replace(/\s+/g, "-"),
    imageUrl: getBestImage(artist.image),
    followers: Number(artist.followerCount || artist.follower_count || 0),
    verified: Boolean(artist.isVerified),
    trackCount: topSongs.length,
    bio: bioText,
    location: artist.dominantLanguage || "",
    website: artist.wiki || "",
    topSongs
  };
}

function scoreTextMatch(value, query) {
  if (!query) {
    return 0;
  }

  const normalizedValue = normalizeText(value);
  const normalizedQuery = normalizeText(query);

  if (!normalizedValue || !normalizedQuery) {
    return 0;
  }

  if (normalizedValue === normalizedQuery) return 100;
  if (normalizedValue.startsWith(normalizedQuery)) return 70;
  if (normalizedValue.includes(normalizedQuery)) return 52;

  const queryTerms = splitTerms(normalizedQuery);
  const valueTerms = splitTerms(normalizedValue);
  return queryTerms.filter((term) => valueTerms.includes(term)).length * 12;
}

function scoreTrack(track, intent) {
  const titleScore = scoreTextMatch(track.title, intent.title || intent.raw) * 1.4;
  const artistScore = scoreTextMatch(track.artist, intent.artist || intent.raw) * 1.2;
  const combinedScore = scoreTextMatch(
    `${track.title} ${track.artist} ${track.album} ${track.language}`,
    intent.raw
  );

  return titleScore + artistScore + combinedScore;
}

function scoreArtist(artist, intent) {
  return (
    scoreTextMatch(artist.name, intent.artist || intent.raw) * 1.5 +
    (artist.isVerified ? 10 : 0)
  );
}

async function searchTracksRaw(query, limit = 12) {
  if (!query?.trim()) {
    return [];
  }

  const results = await fetchFromJioSaavn(
    `/search/songs?query=${encodeURIComponent(query)}&limit=${limit}`
  );

  return (results.results || []).map(normalizeTrack);
}

export async function searchTracks(query) {
  if (!query?.trim()) {
    return getTrendingTracks(18);
  }

  const intent = parseSearchIntent(query);
  const queries = [...new Set([intent.raw, intent.title, intent.artist].filter(Boolean))];
  const responses = await Promise.all(
    queries.map(async (value) => {
      try {
        return await searchTracksRaw(value, 12);
      } catch {
        return [];
      }
    })
  );

  return dedupeById(responses.flat())
    .map((track) => ({
      ...track,
      searchScore: scoreTrack(track, intent)
    }))
    .sort((a, b) => b.searchScore - a.searchScore)
    .slice(0, 18)
    .map(({ searchScore, ...track }) => track);
}

export async function getTrendingTracks(limit = 18) {
  const seedQueries = ["top hindi", "trending songs", "arijit singh", "bollywood hits"];
  const results = await Promise.all(
    seedQueries.map(async (query) => {
      try {
        return await searchTracksRaw(query, 8);
      } catch {
        return [];
      }
    })
  );
  return dedupeById(results.flat()).slice(0, limit);
}

export async function getTracksByIds(ids = []) {
  const uniqueIds = [...new Set(ids.filter(Boolean))];
  const responses = await Promise.all(
    uniqueIds.map(async (id) => {
      try {
        const data = await fetchFromJioSaavn(`/songs/${encodeURIComponent(id)}`);
        return Array.isArray(data) ? data[0] : data;
      } catch {
        return null;
      }
    })
  );

  return responses.filter(Boolean).map(normalizeTrack);
}

export async function searchArtists(query, limit = 5) {
  if (!query?.trim()) {
    return [];
  }

  const results = await fetchFromJioSaavn(
    `/search/artists?query=${encodeURIComponent(query)}&limit=${limit}`
  );

  return results.results || [];
}

export async function getTopTracksByArtist(artistId, limit = 10) {
  const artist = await fetchFromJioSaavn(`/artists/${encodeURIComponent(artistId)}`);
  return (artist.topSongs || []).slice(0, limit).map(normalizeTrack);
}

export async function getArtistById(artistId) {
  const artist = await fetchFromJioSaavn(`/artists/${encodeURIComponent(artistId)}`);
  const topSongs = (artist.topSongs || []).slice(0, 10).map(normalizeTrack);
  return normalizeArtist(artist, topSongs);
}

export async function searchCatalog(query) {
  const intent = parseSearchIntent(query);
  const [songs, artistResults] = await Promise.all([
    searchTracks(query),
    searchArtists(intent.artist || intent.raw).catch(() => [])
  ]);

  const artists = await Promise.all(
    artistResults
      .map((artist) => ({
        ...artist,
        score: scoreArtist(artist, intent)
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map(async (artist) => {
        try {
          return await getArtistById(artist.id);
        } catch {
          return null;
        }
      })
  );

  return {
    songs,
    artists: artists.filter(Boolean)
  };
}

export async function getLyrics(songId) {
  try {
    const data = await fetchFromJioSaavn(`/lyrics/${encodeURIComponent(songId)}`);
    if (data && data.lyrics) {
      // Parse LRC format or plain text lyrics
      return parseLyrics(data.lyrics);
    }
    return [];
  } catch (error) {
    // Handle specific error cases
    if (error.message && error.message.includes('40')) {
      // Lyrics not available for this song
      console.log(`No lyrics available for song ${songId}`);
      return [];
    }
    console.error('Failed to fetch lyrics:', error);
    return [];
  }
}

function parseLyrics(lyricsText) {
  if (!lyricsText) return [];

  const lines = lyricsText.split('\n').filter(line => line.trim());
  const lyrics = [];

  for (const line of lines) {
    // Check if line has timestamp [mm:ss.xx]
    const timestampMatch = line.match(/\[(\d{2}):(\d{2})(?:\.(\d{2}))?\]/);
    if (timestampMatch) {
      const minutes = parseInt(timestampMatch[1]);
      const seconds = parseInt(timestampMatch[2]);
      const centiseconds = timestampMatch[3] ? parseInt(timestampMatch[3]) : 0;
      const time = minutes * 60 + seconds + centiseconds / 100;

      const text = line.replace(/\[.*?\]/, '').trim();
      if (text) {
        lyrics.push({ time, text });
      }
    } else if (line.trim()) {
      // Plain text line without timestamp
      lyrics.push({ time: -1, text: line.trim() });
    }
  }

  // Sort by time if timestamps are available
  return lyrics.sort((a, b) => a.time - b.time);
}
