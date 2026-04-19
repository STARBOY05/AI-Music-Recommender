import { PauseIcon, PlayIcon, SkipNextIcon, SkipPreviousIcon, ExpandIcon } from "./Icons.jsx";
import { getProxiedImageUrl } from "../utils/media.js";

const fallbackCover =
  "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=800&q=80";

function formatDuration(seconds) {
  const safeSeconds = Number.isFinite(seconds) ? seconds : 0;
  const minutes = Math.floor(safeSeconds / 60);
  const remaining = Math.floor(safeSeconds % 60);
  return `${minutes}:${String(remaining).padStart(2, "0")}`;
}

export function BottomPlayerBar({
  song,
  isPlaying,
  currentTime,
  duration,
  canGoNext,
  canGoPrevious,
  onToggle,
  onNext,
  onPrevious,
  onFullScreen
}) {
  if (!song) {
    return null;
  }

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const coverSrc = getProxiedImageUrl(song.coverUrl, fallbackCover);

  return (
    <div className="bottom-player">
      <div className="bottom-player-progress" style={{ width: `${progress}%` }} />

      <div className="bottom-player-track">
        <img
          src={coverSrc}
          alt={`${song.title} cover`}
          onError={(event) => {
            event.currentTarget.src = fallbackCover;
          }}
        />
        <div>
          <strong>{song.title}</strong>
          <p>
            {song.artist} • From {song.album}
          </p>
        </div>
      </div>

      <div className="bottom-player-controls">
        <button className="icon-control" onClick={onPrevious} disabled={!canGoPrevious}>
          <SkipPreviousIcon />
        </button>
        <button className="icon-control icon-control-primary" onClick={onToggle}>
          {isPlaying ? <PauseIcon /> : <PlayIcon />}
        </button>
        <button className="icon-control" onClick={onNext} disabled={!canGoNext}>
          <SkipNextIcon />
        </button>
        {onFullScreen ? (
          <button className="icon-control" onClick={() => onFullScreen(song)} title="Full screen">
            <ExpandIcon />
          </button>
        ) : null}
      </div>

      <div className="bottom-player-meta">
        <span>{formatDuration(currentTime)}</span>
        <span>/</span>
        <span>{formatDuration(duration)}</span>
      </div>
    </div>
  );
}
