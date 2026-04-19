const navItems = [
  { path: "/home", label: "Home" },
  { path: "/discover", label: "Discover" },
  { path: "/library", label: "Library" },
  { path: "/recommender", label: "AI Picks" },
];

export function Header({ stats, activeRoute, onNavigate, user, onLogout }) {
  return (
    <header className="hero-card">
      <div className="hero-copy-block">
        <p className="eyebrow">Daily Music Companion</p>
        <h1>Sonique AI</h1>
        <p className="hero-copy">
          A personal player and recommendation workspace for everyday listening,
          quick focus sessions, and mood-based discovery.
        </p>

        <nav className="hero-nav" aria-label="Primary">
          {navItems.map((item) => (
            <button
              key={item.path}
              className={`chip hero-nav-link ${
                activeRoute === item.path ? "chip-active" : ""
              }`}
              onClick={() => onNavigate(item.path)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="hero-user-row">
          <div className="hero-user-pill">
            <span>Signed in as</span>
            <strong>{user?.username}</strong>
          </div>
          <button className="ghost-button" onClick={onLogout} type="button">
            Logout
          </button>
        </div>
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
          <span>Favorites</span>
          <strong>{stats.favoriteCount}</strong>
        </div>
      </div>
    </header>
  );
}
