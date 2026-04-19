import { BookmarkIcon, HeartIcon, PauseIcon, PlayIcon } from "./Icons.jsx";
import { getProxiedImageUrl } from "../utils/media.js";

const fallbackCover =
  "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=800&q=80";

function durationLabel(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function SongCard({
  song,
  active,
  isPlaying,
  onPlay,
  onAddPlaylist,
  onFavorite,
  secondaryActionLabel = "Save",
  favoriteActionLabel = "Favorite",
  recommendation,
  isInPlaylist = false,
  isFavorited = false
}) {
  const coverSrc = getProxiedImageUrl(song.coverUrl, fallbackCover);

  return (
    <article className={`song-card ${active ? "song-card-active" : ""}`}>
      <img
        src={coverSrc}
        alt={`${song.title} artwork`}
        onError={(event) => {
          event.currentTarget.src = fallbackCover;
        }}
      />
      <div className="song-card-body">
        <div className="song-card-heading">
          <div>
            <h3>{song.title}</h3>
            <p>
              {song.artist} • From {song.album}
            </p>
          </div>
          <span>{durationLabel(song.duration)}</span>
        </div>

        <div className="meta-row">
          <span>{song.mood}</span>
          <span>Energy {song.energy}</span>
          <span>{song.genres.join(" / ")}</span>
        </div>

        {recommendation ? <p className="insight">{recommendation}</p> : null}

        <div className="action-row">
          <button className="primary-button" onClick={() => onPlay(song)}>
            <span className="button-icon">
              {active && isPlaying ? <PauseIcon /> : <PlayIcon />}
            </span>
          </button>
          <button
            className={`icon-action-button ${isInPlaylist ? 'icon-action-button-active' : ''}`}
            onClick={() => onAddPlaylist(song._id)}
            aria-label={secondaryActionLabel}
            title={secondaryActionLabel}
          >
            <BookmarkIcon />
          </button>
          {onFavorite ? (
            <button
              className={`icon-action-button ${isFavorited ? 'icon-action-button-active' : ''}`}
              onClick={() => onFavorite(song._id)}
              aria-label={favoriteActionLabel}
              title={favoriteActionLabel}
            >
              <HeartIcon />
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}
