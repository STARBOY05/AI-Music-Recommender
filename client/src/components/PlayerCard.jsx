import { ExpandIcon, PlayIcon, PauseIcon, SkipNextIcon, SkipPreviousIcon } from "./Icons.jsx";
import { getProxiedImageUrl } from "../utils/media.js";

const fallbackCover =
  "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=800&q=80";

function formatDuration(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;
  return `${minutes}:${String(remaining).padStart(2, "0")}`;
}

export function PlayerCard({
  song,
  isPlaying,
  canGoNext,
  canGoPrevious,
  onToggle,
  onNext,
  onPrevious,
  onFullScreen
}) {
  if (!song) {
    return (
      <section className="glass-panel player-empty">
        <p className="eyebrow">Now Playing</p>
        <h2>Pick a track to start listening</h2>
        <p>Your current JioSaavn stream will appear here with quick controls.</p>
      </section>
    );
  }

  const coverSrc = getProxiedImageUrl(song.coverUrl, fallbackCover);

  return (
    <section className="glass-panel player-card">
      <img
        src={coverSrc}
        alt={`${song.title} cover`}
        onError={(event) => {
          event.currentTarget.src = fallbackCover;
        }}
      />
      <div className="player-content">
        <p className="eyebrow">Now Playing</p>
        <h2>{song.title}</h2>
        <p>
          {song.artist} • From {song.album}
        </p>
        <div className="meta-row">
          <span>{song.mood}</span>
          <span>{song.genres.join(" / ")}</span>
          <span>{formatDuration(song.duration)}</span>
        </div>
        <div className="player-actions">
          <button className="ghost-button" onClick={onPrevious} disabled={!canGoPrevious} title="Previous">
            <SkipPreviousIcon />
          </button>
          <button className="primary-button" onClick={() => onToggle(song)} title={isPlaying ? "Pause" : "Play"}>
            {isPlaying ? <PauseIcon /> : <PlayIcon />}
          </button>
          <button className="ghost-button" onClick={onNext} disabled={!canGoNext} title="Next">
            <SkipNextIcon />
          </button>
          <button className="ghost-button" onClick={() => onFullScreen && onFullScreen(song)} title="Full screen">
            <ExpandIcon />
          </button>
        </div>
      </div>
    </section>
  );
}
