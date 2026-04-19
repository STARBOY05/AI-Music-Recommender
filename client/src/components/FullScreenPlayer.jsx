import { useState, useEffect, useRef } from "react";
import {
  LyricsIcon,
  PauseIcon,
  PlayIcon,
  SkipNextIcon,
  SkipPreviousIcon,
  XIcon,
} from "./Icons.jsx";
import { getProxiedImageUrl } from "../utils/media.js";

const fallbackCover =
  "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=800&q=80";

export function FullScreenPlayer({
  song,
  isPlaying,
  currentTime,
  duration,
  volume,
  onToggle,
  onNext,
  onPrevious,
  onSeek,
  onVolumeChange,
  onClose,
  lyrics = []
}) {
  const [showLyrics, setShowLyrics] = useState(false);
  const progressRef = useRef(null);
  const volumeRef = useRef(null);
  const lyricsContainerRef = useRef(null);

  // Format time as MM:SS
  const formatTime = (seconds) => {
    if (!seconds || !isFinite(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // Handle progress bar click/touch
  const handleProgressInteraction = (event) => {
    if (!progressRef.current || !duration) return;
    const rect = progressRef.current.getBoundingClientRect();
    const clientX = event.touches ? event.touches[0].clientX : event.clientX;
    const clickX = clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, clickX / rect.width));
    const newTime = percentage * duration;
    onSeek?.(newTime);
  };

  // Handle volume bar click/touch
  const handleVolumeInteraction = (event) => {
    if (!volumeRef.current) return;
    const rect = volumeRef.current.getBoundingClientRect();
    const clientX = event.touches ? event.touches[0].clientX : event.clientX;
    const clickX = clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, clickX / rect.width));
    onVolumeChange?.(percentage);
  };

  // Get current lyric line based on time
  const getCurrentLyricIndex = () => {
    if (!lyrics.length || !currentTime) return -1;

    for (let i = 0; i < lyrics.length; i++) {
      if (currentTime >= lyrics[i].time && (!lyrics[i + 1] || currentTime < lyrics[i + 1].time)) {
        return i;
      }
    }
    return -1;
  };

  const currentLyricIndex = getCurrentLyricIndex();
  const coverSrc = getProxiedImageUrl(song?.coverUrl, fallbackCover);

  useEffect(() => {
    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
    };
  }, []);

  useEffect(() => {
    const updateLyricsVisibility = () => {
      setShowLyrics(window.innerWidth >= 900);
    };

    updateLyricsVisibility();
    window.addEventListener("resize", updateLyricsVisibility);

    return () => window.removeEventListener("resize", updateLyricsVisibility);
  }, []);

  // Auto-scroll lyrics
  useEffect(() => {
    if (currentLyricIndex !== -1 && lyricsContainerRef.current) {
      const activeLine = lyricsContainerRef.current.querySelector('.lyric-line-active');
      if (activeLine) {
        activeLine.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }
    }
  }, [currentLyricIndex]);

  if (!song) return null;

  return (
    <div className="fullscreen-player-overlay">
      <div
        className="fullscreen-player-bg"
        style={{
          backgroundImage: `url(${coverSrc})`
        }}
      />      

      <div className={`fullscreen-player-content ${showLyrics && lyrics.length > 0 ? 'lyrics-visible' : ''}`}>
        {/* Header with close button */}
        <header className="fullscreen-player-header">
          <button className="fullscreen-close-btn" onClick={onClose} aria-label="Close full screen">
            <XIcon />
          </button>
        </header>

        {/* Main content */}
        <main className="fullscreen-player-main">
          {/* Album art */}
          <div className="fullscreen-album-art">
            <img
              src={coverSrc}
              alt={`${song.title} album art`}
              onError={(event) => {
                event.currentTarget.src = fallbackCover;
              }}
            />
          </div>

          {/* Song info */}
          <div className="fullscreen-song-info">
            <h1 className="fullscreen-song-title">{song.title}</h1>
            <p className="fullscreen-song-artist">{song.artist}</p>
            <p className="fullscreen-song-album">From {song.album}</p>
          </div>

          {/* Progress bar */}
          <div className="fullscreen-progress-section">
            <div className="fullscreen-time-display">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
            <div
              className="fullscreen-progress-bar"
              ref={progressRef}
              onClick={handleProgressInteraction}
              onTouchStart={handleProgressInteraction}
              onTouchMove={handleProgressInteraction}
            >
              <div
                className="fullscreen-progress-fill"
                style={{
                  width: duration ? `${(currentTime / duration) * 100}%` : "0%"
                }}
              />
            </div>
          </div>

          {/* Playback controls */}
          <div className="fullscreen-controls">
            <button
              className="fullscreen-control-btn fullscreen-control-secondary"
              onClick={onPrevious}
              aria-label="Previous track"
            >
              <SkipPreviousIcon />
            </button>

            <button
              className="fullscreen-control-btn fullscreen-control-primary"
              onClick={onToggle}
              aria-label={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? <PauseIcon /> : <PlayIcon />}
            </button>

            <button
              className="fullscreen-control-btn fullscreen-control-secondary"
              onClick={onNext}
              aria-label="Next track"
            >
              <SkipNextIcon />
            </button>

            <button
              className="fullscreen-control-btn fullscreen-control-secondary"
              onClick={() => setShowLyrics(!showLyrics)}
              aria-label={showLyrics ? "Hide lyrics" : "Show lyrics"}
            >
              <LyricsIcon active={showLyrics} />
            </button>
          </div>

          {/* Volume control */}
          <div className="fullscreen-volume-section">
            <div
              className="fullscreen-volume-bar"
              ref={volumeRef}
              onClick={handleVolumeInteraction}
              onTouchStart={handleVolumeInteraction}
              onTouchMove={handleVolumeInteraction}
            >
              <div className="fullscreen-volume-fill" style={{ width: `${volume * 100}%` }} />
            </div>
            <span className="fullscreen-volume-value">
              {Math.round(volume * 100)}
            </span>
          </div>
        </main>

        {/* Lyrics section */}
        {showLyrics && (
          <aside className="fullscreen-lyrics">
            <div className="lyrics-content" ref={lyricsContainerRef}>
              {lyrics.length > 0 ? (
                lyrics.map((lyric, index) => (
                  <p key={index} className={`lyric-line ${index === currentLyricIndex ? "lyric-line-active" : ""} ${index === currentLyricIndex - 1 ? "lyric-line-prev" : ""} ${index === currentLyricIndex + 1 ? "lyric-line-next" : ""}`}>
                    {lyric.text}
                  </p>
                ))
              ) : (
                <p className="lyric-line lyric-line-empty">
                  No lyrics available for this song
                </p>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
