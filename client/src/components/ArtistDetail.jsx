import { BookmarkIcon, HeartIcon, PauseIcon, PlayIcon } from "./Icons.jsx";
import { getProxiedImageUrl } from "../utils/media.js";

const fallbackArtistImage =
  "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=800&q=80";

export function ArtistDetail({
  artist,
  loading,
  currentSongId,
  isPlaying,
  onBack,
  onPlay,
  onAddPlaylist,
  onFavorite,
  isSongInPlaylist,
  isSongFavorited
}) {
  if (loading) {
    return (
      <section className="glass-panel artist-detail">
        <p className="eyebrow">Artist View</p>
        <h2>Loading artist details...</h2>
      </section>
    );
  }

  if (!artist) {
    return null;
  }

  const imageSrc = getProxiedImageUrl(artist.imageUrl, fallbackArtistImage);

  return (
    <section className="glass-panel artist-detail">
      <button className="ghost-button back-button" onClick={onBack}>
        Back to search
      </button>

      <div className="artist-hero">
        <img
          src={imageSrc}
          alt={`${artist.name} profile`}
          onError={(event) => {
            event.currentTarget.src = fallbackArtistImage;
          }}
        />
        <div>
          <p className="eyebrow">Artist Page</p>
          <h2>{artist.name}</h2>
          <p className="artist-meta">
            @{artist.handle || "unknown"} • {artist.followers.toLocaleString()} followers
          </p>
          <p className="artist-meta">
            {artist.trackCount} tracks {artist.verified ? "• Verified" : ""}
          </p>
          {artist.location ? <p className="artist-meta">{artist.location}</p> : null}
          {artist.bio ? <p className="artist-bio">{artist.bio}</p> : null}
          {artist.website ? (
            <a className="artist-link" href={artist.website} target="_blank" rel="noreferrer">
              {artist.website}
            </a>
          ) : null}
        </div>
      </div>

      <div className="artist-detail-songs">
        {artist.topSongs.map((song, index) => (
          <div key={song._id} className="artist-detail-row">
            <div className="artist-rank">{index + 1}</div>
            <div className="artist-track-copy">
              <strong>{song.title}</strong>
              <p>
                {song.album} • {song.genres.join(" / ")}
              </p>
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
    </section>
  );
}
