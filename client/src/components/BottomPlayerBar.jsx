import { PauseIcon, PlayIcon, SkipNextIcon, SkipPreviousIcon, ExpandIcon } from "./Icons.jsx";

const fallbackCover =
  "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=800&q=80";

function formatDuration(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;
  return `${minutes}:${String(remaining).padStart(2, "0")}`;
}

export function BottomPlayerBar({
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
    return null;
  }

  return (
    <div className="bottom-player">
      <div className="bottom-player-track">
        <img
          src={song.coverUrl}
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
        {onFullScreen && (
          <button className="icon-control" onClick={() => onFullScreen(song)} title="Full screen">
            <ExpandIcon />
          </button>
        )}
      </div>

      <div className="bottom-player-meta">
        <span>{song.language}</span>
        <span>{formatDuration(song.duration)}</span>
      </div>
    </div>
  );
}
