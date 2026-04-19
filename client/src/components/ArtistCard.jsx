import { BookmarkIcon, HeartIcon, PauseIcon, PlayIcon } from "./Icons.jsx";
import { getProxiedImageUrl } from "../utils/media.js";

const fallbackArtistImage =
  "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=800&q=80";

export function ArtistCard({
  artist,
  currentSongId,
  isPlaying,
  onOpenArtist,
  onPlay,
  onAddPlaylist,
  onFavorite,
  isSongInPlaylist,
  isSongFavorited
}) {
  const imageSrc = getProxiedImageUrl(artist.imageUrl, fallbackArtistImage);

  return (
    <article className="artist-card">
      <div className="artist-card-header">
        <img
          src={imageSrc}
          alt={`${artist.name} profile`}
          onError={(event) => {
            event.currentTarget.src = fallbackArtistImage;
          }}
        />
        <div className="artist-card-copy">
          <p className="eyebrow">Artist Match</p>
          <h3>{artist.name}</h3>
          <p className="artist-meta">
            @{artist.handle || "unknown"} • {artist.followers.toLocaleString()} followers
          </p>
          <p className="artist-meta">
            {artist.trackCount} tracks {artist.verified ? "• Verified" : ""}
          </p>
          <button className="ghost-button artist-open-button" onClick={() => onOpenArtist(artist)}>
            Open artist page
          </button>
        </div>
      </div>

      <div className="artist-song-list">
        {artist.topSongs.map((song) => (
          <div key={song._id} className="artist-song-row">
            <div>
              <strong>{song.title}</strong>
              <p>{song.album}</p>
            </div>
            <div className="artist-song-actions">
              <button className="primary-button" onClick={() => onPlay(song)}>
                <span className="button-icon">
                  {currentSongId === song._id && isPlaying ? <PauseIcon /> : <PlayIcon />}
                </span>
              </button>
              <button
                className={`icon-action-button ${isSongInPlaylist ? 'icon-action-button-active' : ''}`}
                onClick={() => onAddPlaylist(song._id)}
                aria-label="Save"
                title="Save"
              >
                <BookmarkIcon />
              </button>
              {onFavorite ? (
                <button
                  className={`icon-action-button ${isSongFavorited ? 'icon-action-button-active' : ''}`}
                  onClick={() => onFavorite(song._id)}
                  aria-label="Favorite"
                  title="Favorite"
                >
                  <HeartIcon />
                </button>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </article>
  );
}
