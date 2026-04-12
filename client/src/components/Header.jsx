export function Header({ stats }) {
  return (
    <header className="hero-card">
      <div>
        <p className="eyebrow">Daily Music Companion</p>
        <h1>Sonique AI</h1>
        <p className="hero-copy">
          A personal player and recommendation workspace for everyday listening,
          quick focus sessions, and mood-based discovery.
        </p>
      </div>

      <div className="hero-grid">
        <div>
          <span>Visible Tracks</span>
          <strong>{stats.totalSongs}</strong>
        </div>
        <div>
          <span>Artists</span>
          <strong>{stats.totalArtists}</strong>
        </div>
        <div>
          <span>Playlist</span>
          <strong>{stats.playlistCount}</strong>
        </div>
      </div>
    </header>
  );
}

