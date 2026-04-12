import { SongCard } from "./SongCard.jsx";

export function LibraryView({
  activeTab,
  onTabChange,
  playlistSongs,
  favoriteSongs,
  currentSongId,
  isPlaying,
  onPlay,
  onAddPlaylist,
  onRemovePlaylist,
  onAddFavorite,
  onRemoveFavorite,
  isSongInPlaylist,
  isSongFavorited
}) {
  const items = activeTab === "playlist" ? playlistSongs : favoriteSongs;

  return (
    <section className="glass-panel library-view">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Your Library</p>
          <h2>Playlist and favorites</h2>
        </div>
      </div>

      <div className="library-tabs">
        <button
          className={`chip ${activeTab === "playlist" ? "chip-active" : ""}`}
          onClick={() => onTabChange("playlist")}
        >
          Playlist ({playlistSongs.length})
        </button>
        <button
          className={`chip ${activeTab === "favorites" ? "chip-active" : ""}`}
          onClick={() => onTabChange("favorites")}
        >
          Favorites ({favoriteSongs.length})
        </button>
      </div>

      {items.length === 0 ? (
        <p className="library-empty">
          {activeTab === "playlist"
            ? "Your playlist is empty. Save tracks from search, artists, or recommendations."
            : "You have no favorites yet. Heart a few songs to build your favorites shelf."}
        </p>
      ) : (
        <div className="stack-list">
          {items.map((song) => (
            <SongCard
              key={`${activeTab}-${song._id}`}
              song={song}
              active={currentSongId === song._id}
              isPlaying={isPlaying}
              onPlay={(selected) => onPlay(selected, items)}
              onAddPlaylist={activeTab === "playlist" ? onRemovePlaylist : onAddPlaylist}
              onFavorite={activeTab === "favorites" ? onRemoveFavorite : onAddFavorite}
              secondaryActionLabel={activeTab === "playlist" ? "Remove" : "Save"}
              favoriteActionLabel={activeTab === "favorites" ? "Unfavorite" : "Favorite"}
              isInPlaylist={activeTab === "playlist" || isSongInPlaylist(song._id)}
              isFavorited={activeTab === "favorites" || isSongFavorited(song._id)}
            />
          ))}
        </div>
      )}
    </section>
  );
}

