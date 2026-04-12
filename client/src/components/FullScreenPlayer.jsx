import { useState, useEffect, useRef } from "react";
import { PauseIcon, PlayIcon, SkipNextIcon, SkipPreviousIcon, XIcon } from "./Icons.jsx";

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
  const [showLyrics, setShowLyrics] = useState(true);
  const progressRef = useRef(null);
  const volumeRef = useRef(null);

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

  if (!song) return null;

  return (
    <div className="fullscreen-player-overlay">
      <div
        className="fullscreen-player-bg"
        style={{
          backgroundImage: `url(${song.coverUrl || fallbackCover})`
        }}
      />

      <div className="fullscreen-player-content">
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
              src={song.coverUrl}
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
              <div
                className="fullscreen-volume-fill"
                style={{ width: `${volume * 100}%` }}
              />
            </div>
          </div>
        </main>

        {/* Lyrics section */}
        {lyrics.length > 0 && (
          <aside className="fullscreen-lyrics">
            <div className="lyrics-content">
              {lyrics.map((lyric, index) => (
                <p
                  key={index}
                  className={`lyric-line ${
                    index === currentLyricIndex ? "lyric-line-active" : ""
                  } ${index === currentLyricIndex - 1 ? "lyric-line-prev" : ""} ${
                    index === currentLyricIndex + 1 ? "lyric-line-next" : ""
                  }`}
                >
                  {lyric.text}
                </p>
              ))}
            </div>
          </aside>
        )}

        {/* No lyrics message */}
        {lyrics.length === 0 && showLyrics && (
          <aside className="fullscreen-lyrics">
            <div className="lyrics-content">
              <p className="lyric-line" style={{ opacity: 0.7, fontStyle: 'italic' }}>
                No lyrics available for this song
              </p>
            </div>
          </aside>
        )}

        {/* Toggle lyrics button */}
        <button
          className="lyrics-toggle-btn"
          onClick={() => setShowLyrics(!showLyrics)}
        >
          {showLyrics ? "Hide Lyrics" : "Show Lyrics"}
        </button>
      </div>
    </div>
  );
}