import { useEffect, useState } from "react";
import { ArtistCard } from "./components/ArtistCard.jsx";
import { ArtistDetail } from "./components/ArtistDetail.jsx";
import { AuthScreen } from "./components/AuthScreen.jsx";
import { BottomPlayerBar } from "./components/BottomPlayerBar.jsx";
import { FullScreenPlayer } from "./components/FullScreenPlayer.jsx";
import { Header } from "./components/Header.jsx";
import { LibraryView } from "./components/LibraryView.jsx";
import { PlayerCard } from "./components/PlayerCard.jsx";
import { PreferenceForm } from "./components/PreferenceForm.jsx";
import { SongCard } from "./components/SongCard.jsx";
import { useAudioPlayer } from "./hooks/useAudioPlayer.js";

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const authStorageKey = "sonique-auth";
const defaultRoute = "/home";
const validRoutes = new Set([
  "/home",
  "/discover",
  "/library",
  "/recommender",
]);

function getHashRoute() {
  const route = window.location.hash.replace(/^#/, "") || defaultRoute;
  return validRoutes.has(route) ? route : defaultRoute;
}

function getStoredAuth() {
  const storedValue = window.localStorage.getItem(authStorageKey);

  if (!storedValue) {
    return { token: "", user: null };
  }

  try {
    const parsedValue = JSON.parse(storedValue);
    return {
      token: parsedValue.token || "",
      user: parsedValue.user || null
    };
  } catch {
    return { token: "", user: null };
  }
}

function persistAuth(authState) {
  if (!authState?.token || !authState?.user) {
    window.localStorage.removeItem(authStorageKey);
    return;
  }

  window.localStorage.setItem(authStorageKey, JSON.stringify(authState));
}

async function apiFetch(path, options = {}, token = "") {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${apiUrl}${path}`, {
    ...options,
    headers
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    throw new Error(payload?.message || `Request failed: ${response.status}`);
  }

  return payload;
}

function SectionHeader({ eyebrow, title, description, action }) {
  return (
    <div className="page-section-header">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
        {description ? <p className="section-copy">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

export default function App() {
  const storedAuth = getStoredAuth();
  const [route, setRoute] = useState(getHashRoute);
  const [authToken, setAuthToken] = useState(storedAuth.token);
  const [currentUser, setCurrentUser] = useState(storedAuth.user);
  const [authLoading, setAuthLoading] = useState(Boolean(storedAuth.token));
  const [authMessage, setAuthMessage] = useState("Login to open your personal music space.");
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
  const {
    currentSong,
    currentIndex,
    currentTime,
    duration,
    isPlaying,
    queue,
    volume,
    playNext,
    playPrevious,
    playWithQueue,
    toggleSong,
    seekTo,
    setVolume,
  } = useAudioPlayer();

  useEffect(() => {
    function syncRoute() {
      setRoute(getHashRoute());
    }

    window.addEventListener("hashchange", syncRoute);
    syncRoute();

    return () => window.removeEventListener("hashchange", syncRoute);
  }, []);

  useEffect(() => {
    persistAuth({ token: authToken, user: currentUser });
  }, [authToken, currentUser]);

  useEffect(() => {
    if (!authToken) {
      setAuthLoading(false);
      return;
    }

    async function restoreSession() {
      try {
        const data = await apiFetch("/auth/me", {}, authToken);
        setCurrentUser(data.user);
        setAuthMessage(`Welcome back, ${data.user.username}.`);
      } catch (error) {
        console.error(error);
        setAuthToken("");
        setCurrentUser(null);
        setAuthMessage("Your session expired. Please login again.");
      } finally {
        setAuthLoading(false);
      }
    }

    restoreSession();
  }, [authToken]);

  function resetAppState() {
    setSongs([]);
    setArtists([]);
    setSelectedArtist(null);
    setRecommendations([]);
    setLyrics([]);
    setSearch("");
    setIsFullScreen(false);
    setOverview({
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
  }

  function navigateTo(nextRoute) {
    const targetRoute = validRoutes.has(nextRoute) ? nextRoute : defaultRoute;

    if (targetRoute === route) {
      return;
    }

    window.location.hash = targetRoute;
  }

  async function refreshOverview() {
    const overviewData = await apiFetch("/library/overview", {}, authToken);
    setOverview(overviewData);
    return overviewData;
  }

  async function loadBaseData(query = "") {
    if (!authToken) {
      return;
    }

    const musicPath = query
      ? `/songs/search?q=${encodeURIComponent(query)}`
      : "/songs";
    const [songResult, overviewResult] = await Promise.allSettled([
      apiFetch(musicPath, {}, authToken),
      apiFetch("/library/overview", {}, authToken),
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
      const recommendationData = await apiFetch(
        "/recommendations",
        {
          method: "POST",
          body: JSON.stringify({
            favoriteGenres: nextOverview.profile.favoriteGenres,
            currentMood: nextOverview.profile.currentMood,
            energyTarget: nextOverview.profile.energyTarget,
          }),
        },
        authToken
      );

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
    if (!authToken || !currentUser) {
      return;
    }

    loadBaseData().catch((error) => {
      console.error(error);
      setStatus(
        "Could not load the app. Check API, MongoDB, and network access.",
      );
    });
  }, [authToken, currentUser]);

  useEffect(() => {
    if (!authToken || !currentUser) {
      return;
    }

    const timeoutId = setTimeout(() => {
      loadBaseData(search).catch((error) => {
        console.error(error);
        setStatus("Search could not refresh right now.");
      });
    }, 350);

    return () => clearTimeout(timeoutId);
  }, [search, authToken, currentUser]);

  async function handleAuthSubmit(mode, payload) {
    setAuthLoading(true);

    try {
      const endpoint = mode === "register" ? "/auth/register" : "/auth/login";
      const data = await apiFetch(endpoint, {
        method: "POST",
        body: JSON.stringify(payload)
      });

      setAuthToken(data.token);
      setCurrentUser(data.user);
      setAuthMessage(
        mode === "register"
          ? `Account created for ${data.user.username}.`
          : `Logged in as ${data.user.username}.`
      );
      setStatus("Loading your music space...");
      navigateTo("/home");
    } catch (error) {
      console.error(error);
      setAuthMessage(error.message);
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogout() {
    try {
      await apiFetch("/auth/logout", { method: "POST" }, authToken);
    } catch (error) {
      console.error(error);
    } finally {
      setAuthToken("");
      setCurrentUser(null);
      resetAppState();
      setAuthMessage("Logged out. Login again to continue.");
      setStatus("Loading your music space...");
    }
  }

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

    await apiFetch(
      "/library/recent",
      {
        method: "POST",
        body: JSON.stringify({ songId: song._id }),
      },
      authToken
    );

    await refreshOverview();
  }

  async function addToPlaylist(songId) {
    await apiFetch(
      "/library/playlist",
      {
        method: "POST",
        body: JSON.stringify({ songId }),
      },
      authToken
    );

    await refreshOverview();
    setStatus("Saved to your daily playlist.");
  }

  async function removeFromPlaylist(songId) {
    await apiFetch(
      `/library/playlist/${songId}`,
      {
        method: "DELETE",
      },
      authToken
    );

    await refreshOverview();
    setStatus("Removed from your playlist.");
  }

  async function addToFavorites(songId) {
    await apiFetch(
      "/library/favorite",
      {
        method: "POST",
        body: JSON.stringify({ songId }),
      },
      authToken
    );

    await refreshOverview();
    setStatus("Added to favorites.");
  }

  async function removeFromFavorites(songId) {
    await apiFetch(
      `/library/favorite/${songId}`,
      {
        method: "DELETE",
      },
      authToken
    );

    await refreshOverview();
    setStatus("Removed from favorites.");
  }

  function isSongInPlaylist(songId) {
    return overview.playlistSongs.some((song) => song._id === songId);
  }

  function isSongFavorited(songId) {
    return overview.favoriteSongs.some((song) => song._id === songId);
  }

  async function openArtist(artist) {
    setArtistLoading(true);
    navigateTo("/discover");

    try {
      const artistData = await apiFetch(`/songs/artists/${artist._id}`, {}, authToken);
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
    navigateTo("/recommender");

    try {
      const data = await apiFetch(
        "/recommendations",
        {
          method: "POST",
          body: JSON.stringify(preferences),
        },
        authToken
      );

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

    try {
      const lyricsData = await apiFetch(`/songs/${song._id}/lyrics`, {}, authToken);
      setLyrics(lyricsData);
    } catch (error) {
      console.error("Failed to fetch lyrics:", error);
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
  }

  const heroAction = currentSong ? (
    <button className="primary-button" onClick={() => navigateTo("/discover")}>
      Keep exploring
    </button>
  ) : (
    <button className="primary-button" onClick={() => navigateTo("/discover")}>
      Start with search
    </button>
  );

  const recentSection = (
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
  );

  const recommendationCards = recommendations.map((song) => (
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
  ));

  const discoverContent = selectedArtist || artistLoading ? (
    <ArtistDetail
      artist={selectedArtist}
      loading={artistLoading}
      currentSongId={currentSong?._id}
      isPlaying={isPlaying}
      onBack={() => setSelectedArtist(null)}
      onPlay={(song) => logAndPlay(song, selectedArtist?.topSongs || [])}
      onAddPlaylist={addToPlaylist}
      onFavorite={addToFavorites}
      isSongInPlaylist={isSongInPlaylist}
      isSongFavorited={isSongFavorited}
    />
  ) : (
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
  );

  function renderRouteContent() {
    switch (route) {
      case "/discover":
        return (
          <section className="page-grid page-grid-discover">
            <div className="page-main-column">
              <section className="glass-panel search-panel">
                <SectionHeader
                  eyebrow="Discover"
                  title="Search songs and artists"
                  description="Keep search, artist results, and playback in one focused place."
                  action={<p className="status-text">{status}</p>}
                />
                <input
                  className="search-input"
                  placeholder="Search songs or artists on JioSaavn..."
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setSelectedArtist(null);
                  }}
                />
                {discoverContent}
              </section>
            </div>
            <aside className="page-side-column">
              {recentSection}
            </aside>
          </section>
        );
      case "/library":
        return (
          <section className="page-grid">
            <div className="page-main-column">
              <section className="glass-panel library-screen">
                <SectionHeader
                  eyebrow="Collection"
                  title="Your saved music"
                  description="Jump between playlist and favorites without the search noise."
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
              </section>
            </div>
            <aside className="page-side-column">
              {recentSection}
            </aside>
          </section>
        );
      case "/recommender":
        return (
          <section className="page-grid">
            <div className="page-main-column">
              <section className="glass-panel recommendation-screen">
                <SectionHeader
                  eyebrow="AI Recommender"
                  title="Tune your picks"
                  description="Refine your mood, energy, and taste here, then play from a calmer recommendation view."
                  action={<p className="status-text">{status}</p>}
                />
                <PreferenceForm
                  initialPreferences={overview.profile}
                  onSubmit={refreshRecommendations}
                  loading={loadingRecommendations}
                />
              </section>

              <section className="glass-panel recommendation-results">
                <SectionHeader
                  eyebrow="For You"
                  title="Recommended next"
                  description="Fresh picks generated around your current vibe."
                />
                <div className="stack-list">{recommendationCards}</div>
              </section>
            </div>
            <aside className="page-side-column">
              {recentSection}
            </aside>
          </section>
        );
      case "/home":
      default:
        return (
          <section className="page-grid">
            <div className="page-main-column">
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

              <section className="dashboard-highlights">
                <section className="glass-panel quick-panel">
                  <SectionHeader
                    eyebrow="Start Here"
                    title="Pick what you want to do"
                    description="The app is now split into calmer spaces, so you can go straight to discovery, saved music, or AI recommendations."
                    action={heroAction}
                  />
                  <div className="route-card-grid">
                    <button
                      className="route-card"
                      onClick={() => navigateTo("/discover")}
                    >
                      <p className="eyebrow">Discover</p>
                      <h3>Search songs and artists</h3>
                      <p>Find a track, open an artist page, and start playback.</p>
                    </button>
                    <button
                      className="route-card"
                      onClick={() => navigateTo("/library")}
                    >
                      <p className="eyebrow">Library</p>
                      <h3>Open playlist and favorites</h3>
                      <p>Manage your personal collection without extra panels around it.</p>
                    </button>
                    <button
                      className="route-card"
                      onClick={() => navigateTo("/recommender")}
                    >
                      <p className="eyebrow">AI Picks</p>
                      <h3>Refresh your mood-based queue</h3>
                      <p>Adjust energy and taste, then listen from a cleaner recommendations view.</p>
                    </button>
                  </div>
                </section>

                <section className="glass-panel quick-panel">
                  <SectionHeader
                    eyebrow="Now Trending"
                    title="Quick picks from the live catalog"
                    description="A short preview instead of the full discovery feed."
                  />
                  <div className="song-grid compact-grid">
                    {songs.slice(0, 4).map((song) => (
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
                </section>
              </section>
            </div>

            <aside className="page-side-column">
              <section className="glass-panel">
                <SectionHeader
                  eyebrow="For You"
                  title="Recommended next"
                  description="A short preview to keep the home screen lightweight."
                />
                <div className="stack-list">{recommendationCards.slice(0, 3)}</div>
                <button
                  className="ghost-button section-button"
                  onClick={() => navigateTo("/recommender")}
                >
                  Open full recommender
                </button>
              </section>
              {recentSection}
            </aside>
          </section>
        );
    }
  }

  if (authLoading && !currentUser) {
    return <AuthScreen onSubmit={handleAuthSubmit} loading={true} message="Checking your session..." />;
  }

  if (!authToken || !currentUser) {
    return (
      <AuthScreen
        onSubmit={handleAuthSubmit}
        loading={authLoading}
        message={authMessage}
      />
    );
  }

  return (
    <div className="app-shell">
      <div className="background-orb orb-one" />
      <div className="background-orb orb-two" />

      <main className="app-layout">
        <Header
          stats={overview.stats}
          activeRoute={route}
          onNavigate={navigateTo}
          user={currentUser}
          onLogout={handleLogout}
        />
        {renderRouteContent()}
      </main>

      {isFullScreen && (
        <FullScreenPlayer
          song={currentSong}
          isPlaying={isPlaying}
          currentTime={currentTime}
          duration={duration}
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
        currentTime={currentTime}
        duration={duration}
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
