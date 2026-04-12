import { useEffect, useState } from "react";
import { ArtistCard } from "./components/ArtistCard.jsx";
import { ArtistDetail } from "./components/ArtistDetail.jsx";
import { BottomPlayerBar } from "./components/BottomPlayerBar.jsx";
import { FullScreenPlayer } from "./components/FullScreenPlayer.jsx";
import { Header } from "./components/Header.jsx";
import { LibraryView } from "./components/LibraryView.jsx";
import { PlayerCard } from "./components/PlayerCard.jsx";
import { PreferenceForm } from "./components/PreferenceForm.jsx";
import { SongCard } from "./components/SongCard.jsx";
import { useAudioPlayer } from "./hooks/useAudioPlayer.js";

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function apiFetch(path, options = {}) {
  const response = await fetch(`${apiUrl}${path}`, {
    headers: {
      "Content-Type": "application/json",
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return response.json();
}

export default function App() {
  const [songs, setSongs] = useState([]);
  const [artists, setArtists] = useState([]);
  const [selectedArtist, setSelectedArtist] = useState(null);
  const [artistLoading, setArtistLoading] = useState(false);
  const [activeLibraryTab, setActiveLibraryTab] = useState("playlist");
  const [overview, setOverview] = useState({
    profile: {
      favoriteGenres: ["indie", "pop"],
      currentMood: "focus",
      energyTarget: 60,
    },
    stats: {
      totalSongs: 0,
      totalArtists: 0,
      playlistCount: 0,
      favoriteCount: 0,
    },
    recentSongs: [],
    playlistSongs: [],
    favoriteSongs: [],
  });
  const [recommendations, setRecommendations] = useState([]);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("Loading your music space...");
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [lyrics, setLyrics] = useState([]);
  const [volume, setVolumeState] = useState(0.7);
  const {
    currentSong,
    currentIndex,
    isPlaying,
    queue,
    playNext,
    playPrevious,
    playWithQueue,
    toggleSong,
    seekTo,
    setVolume,
    getCurrentTime,
    getDuration
  } = useAudioPlayer();

  async function refreshOverview() {
    const overviewData = await apiFetch("/library/overview");
    setOverview(overviewData);
    return overviewData;
  }

  async function loadBaseData(query = "") {
    const musicPath = query
      ? `/songs/search?q=${encodeURIComponent(query)}`
      : "/songs";
    const [songResult, overviewResult] = await Promise.allSettled([
      apiFetch(musicPath),
      apiFetch("/library/overview"),
    ]);

    if (songResult.status === "fulfilled") {
      if (query) {
        setSongs(songResult.value.songs || []);
        setArtists(songResult.value.artists || []);
      } else {
        setSongs(songResult.value);
        setArtists([]);
      }
    } else {
      setSongs([]);
      setArtists([]);
    }

    const nextOverview =
      overviewResult.status === "fulfilled" ? overviewResult.value : overview;

    if (overviewResult.status === "fulfilled") {
      setOverview(nextOverview);
    }

    if (
      songResult.status !== "fulfilled" &&
      overviewResult.status !== "fulfilled"
    ) {
      setStatus("Backend unavailable. Start the API server on port 5000.");
      return;
    }

    setStatus("Ready for your next listening session.");

    try {
      const recommendationData = await apiFetch("/recommendations", {
        method: "POST",
        body: JSON.stringify({
          favoriteGenres: nextOverview.profile.favoriteGenres,
          currentMood: nextOverview.profile.currentMood,
          energyTarget: nextOverview.profile.energyTarget,
        }),
      });

      setRecommendations(recommendationData.recommendations);
    } catch (error) {
      console.error(error);
      setRecommendations([]);
      setStatus(
        "Library loaded, but recommendations are temporarily unavailable.",
      );
    }
  }

  useEffect(() => {
    loadBaseData().catch((error) => {
      console.error(error);
      setStatus(
        "Could not load the app. Check API, MongoDB, and network access.",
      );
    });
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      loadBaseData(search).catch((error) => {
        console.error(error);
        setStatus("Search could not refresh right now.");
      });
    }, 350);

    return () => clearTimeout(timeoutId);
  }, [search]);

  async function logAndPlay(song, sourceQueue = []) {
    const nextQueue = sourceQueue.length
      ? sourceQueue
      : queue.length
        ? queue
        : songs;

    if (currentSong?._id === song._id) {
      toggleSong(song);
    } else {
      await playWithQueue(song, nextQueue);
    }

    await apiFetch("/library/recent", {
      method: "POST",
      body: JSON.stringify({ songId: song._id }),
    });

    await refreshOverview();
  }

  async function addToPlaylist(songId) {
    await apiFetch("/library/playlist", {
      method: "POST",
      body: JSON.stringify({ songId }),
    });

    await refreshOverview();
    setStatus("Saved to your daily playlist.");
  }

  async function removeFromPlaylist(songId) {
    await apiFetch(`/library/playlist/${songId}`, {
      method: "DELETE",
    });

    await refreshOverview();
    setStatus("Removed from your playlist.");
  }

  async function addToFavorites(songId) {
    await apiFetch("/library/favorite", {
      method: "POST",
      body: JSON.stringify({ songId }),
    });

    await refreshOverview();
    setStatus("Added to favorites.");
  }

  async function removeFromFavorites(songId) {
    await apiFetch(`/library/favorite/${songId}`, {
      method: "DELETE",
    });

    await refreshOverview();
    setStatus("Removed from favorites.");
  }

  function isSongInPlaylist(songId) {
    return overview.playlistSongs.some(song => song._id === songId);
  }

  function isSongFavorited(songId) {
    return overview.favoriteSongs.some(song => song._id === songId);
  }

  async function openArtist(artist) {
    setArtistLoading(true);

    try {
      const artistData = await apiFetch(`/songs/artists/${artist._id}`);
      setSelectedArtist(artistData);
      setStatus(`Viewing ${artistData.name}`);
    } catch (error) {
      console.error(error);
      setStatus("Could not load that artist right now.");
    } finally {
      setArtistLoading(false);
    }
  }

  async function refreshRecommendations(preferences) {
    setLoadingRecommendations(true);

    try {
      const data = await apiFetch("/recommendations", {
        method: "POST",
        body: JSON.stringify(preferences),
      });

      setRecommendations(data.recommendations);
      await refreshOverview();
      setStatus("Recommendations updated for your current vibe.");
    } finally {
      setLoadingRecommendations(false);
    }
  }

  async function openFullScreen(song) {
    setIsFullScreen(true);
    setStatus(`Now playing ${song.title} in full screen`);

    // Fetch lyrics for the song
    try {
      const lyricsData = await apiFetch(`/songs/${song._id}/lyrics`);
      setLyrics(lyricsData);
    } catch (error) {
      console.error('Failed to fetch lyrics:', error);
      setLyrics([]);
    }
  }

  function closeFullScreen() {
    setIsFullScreen(false);
    setLyrics([]);
  }

  function handleSeek(time) {
    seekTo(time);
  }

  function handleVolumeChange(newVolume) {
    setVolume(newVolume);
    setVolumeState(newVolume);
  }

  return (
    <div className="app-shell">
      <div className="background-orb orb-one" />
      <div className="background-orb orb-two" />

      <main className="app-layout">
        <Header stats={overview.stats} />

        <section className="dashboard-grid">
          <div className="main-column">
            <PlayerCard
              song={currentSong}
              isPlaying={isPlaying}
              canGoNext={currentIndex < queue.length - 1}
              canGoPrevious={currentIndex > 0}
              onToggle={() => toggleSong(currentSong)}
              onNext={playNext}
              onPrevious={playPrevious}
              onFullScreen={openFullScreen}
            />

            <LibraryView
              activeTab={activeLibraryTab}
              onTabChange={setActiveLibraryTab}
              playlistSongs={overview.playlistSongs}
              favoriteSongs={overview.favoriteSongs}
              currentSongId={currentSong?._id}
              isPlaying={isPlaying}
              onPlay={logAndPlay}
              onAddPlaylist={addToPlaylist}
              onRemovePlaylist={removeFromPlaylist}
              onAddFavorite={addToFavorites}
              onRemoveFavorite={removeFromFavorites}
              isSongInPlaylist={isSongInPlaylist}
              isSongFavorited={isSongFavorited}
            />

            <div className="search-section">
              <p className="status-text">{status}</p>
              <input
                className="search-input"
                placeholder="Search songs or artists on JioSaavn..."
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setSelectedArtist(null);
                }}
              />
              {selectedArtist || artistLoading ? (
                <ArtistDetail
                  artist={selectedArtist}
                  loading={artistLoading}
                  currentSongId={currentSong?._id}
                  isPlaying={isPlaying}
                  onBack={() => setSelectedArtist(null)}
                  onPlay={(song) =>
                    logAndPlay(song, selectedArtist?.topSongs || [])
                  }
                  onAddPlaylist={addToPlaylist}
                  onFavorite={addToFavorites}
                  isSongInPlaylist={isSongInPlaylist}
                  isSongFavorited={isSongFavorited}
                />
              ) : null}
            <section className="search-results">
                            <div className="song-grid">
                {songs.map((song) => (
                  <SongCard
                    key={song._id}
                    song={song}
                    active={currentSong?._id === song._id}
                    isPlaying={isPlaying}
                    onPlay={(selected) => logAndPlay(selected, songs)}
                    onAddPlaylist={addToPlaylist}
                    onFavorite={addToFavorites}
                    isInPlaylist={isSongInPlaylist(song._id)}
                    isFavorited={isSongFavorited(song._id)}
                  />
                ))}
              </div>
              {artists.length > 0 ? (
                <div className="artist-grid">
                  {artists.map((artist) => (
                    <ArtistCard
                      key={artist._id}
                      artist={artist}
                      currentSongId={currentSong?._id}
                      isPlaying={isPlaying}
                      onOpenArtist={openArtist}
                      onPlay={(song) => logAndPlay(song, artist.topSongs)}
                      onAddPlaylist={addToPlaylist}
                      onFavorite={addToFavorites}
                      isSongInPlaylist={isSongInPlaylist}
                      isSongFavorited={isSongFavorited}
                    />
                  ))}
                </div>
              ) : null}
            </section>
            </div>
          </div>

          <aside className="side-column">
            <section className="glass-panel">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">For You</p>
                  <h2>Recommended next</h2>
                </div>
              </div>
              <div className="stack-list">
                {recommendations.map((song) => (
                  <SongCard
                    key={song._id}
                    song={song}
                    active={currentSong?._id === song._id}
                    isPlaying={isPlaying}
                    onPlay={(selected) => logAndPlay(selected, recommendations)}
                    onAddPlaylist={addToPlaylist}
                    onFavorite={addToFavorites}
                    secondaryActionLabel="Queue"
                    recommendation={song.insight}
                    isInPlaylist={isSongInPlaylist(song._id)}
                    isFavorited={isSongFavorited(song._id)}
                  />
                ))}
              </div>
            </section>

            <section className="glass-panel mini-section">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">Recent</p>
                  <h2>Played lately</h2>
                </div>
              </div>
              <div className="mini-list">
                {overview.recentSongs.map((song) => (
                  <button
                    key={song._id}
                    className="mini-item"
                    onClick={() => logAndPlay(song, overview.recentSongs)}
                  >
                    <span>{song.title}</span>
                    <small>{song.artist}</small>
                  </button>
                ))}
              </div>
            </section>

            <PreferenceForm
              initialPreferences={overview.profile}
              onSubmit={refreshRecommendations}
              loading={loadingRecommendations}
            />
          </aside>
        </section>
      </main>

      {isFullScreen && (
        <FullScreenPlayer
          song={currentSong}
          isPlaying={isPlaying}
          currentTime={getCurrentTime()}
          duration={getDuration()}
          volume={volume}
          onToggle={() => toggleSong(currentSong)}
          onNext={playNext}
          onPrevious={playPrevious}
          onSeek={handleSeek}
          onVolumeChange={handleVolumeChange}
          onClose={closeFullScreen}
          lyrics={lyrics}
        />
      )}

      <BottomPlayerBar
        song={currentSong}
        isPlaying={isPlaying}
        canGoNext={currentIndex < queue.length - 1}
        canGoPrevious={currentIndex > 0}
        onToggle={() => toggleSong(currentSong)}
        onNext={playNext}
        onPrevious={playPrevious}
        onFullScreen={openFullScreen}
      />
    </div>
  );
}
