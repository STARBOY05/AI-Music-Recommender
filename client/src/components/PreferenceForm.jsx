import { useEffect, useState } from "react";

const genreOptions = [
  "hindi",
  "punjabi",
  "tamil",
  "telugu",
  "romantic",
  "bollywood",
  "lofi",
  "devotional",
  "dance",
  "ghazal"
];

const moodOptions = ["soft", "focus", "calm", "happy", "study", "hype", "relaxed", "motivated"];

export function PreferenceForm({ initialPreferences, onSubmit, loading }) {
  const [favoriteGenres, setFavoriteGenres] = useState(
    initialPreferences.favoriteGenres || ["hindi", "romantic"]
  );
  const [currentMood, setCurrentMood] = useState(initialPreferences.currentMood || "soft");
  const [energyTarget, setEnergyTarget] = useState(initialPreferences.energyTarget || 60);

  useEffect(() => {
    setFavoriteGenres(initialPreferences.favoriteGenres || ["hindi", "romantic"]);
    setCurrentMood(initialPreferences.currentMood || "soft");
    setEnergyTarget(initialPreferences.energyTarget || 60);
  }, [initialPreferences]);

  function toggleGenre(genre) {
    setFavoriteGenres((current) =>
      current.includes(genre)
        ? current.filter((item) => item !== genre)
        : [...current, genre].slice(-4)
    );
  }

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit({ favoriteGenres, currentMood, energyTarget: Number(energyTarget) });
  }

  return (
    <form className="glass-panel preference-form" onSubmit={handleSubmit}>
      <div className="panel-heading">
        <div>
          <p className="eyebrow">AI Recommender</p>
          <h2>Tune your picks</h2>
        </div>
        <button className="primary-button" type="submit" disabled={loading}>
          {loading ? "Thinking..." : "Refresh picks"}
        </button>
      </div>

      <label>
        Listening mood
        <select value={currentMood} onChange={(event) => setCurrentMood(event.target.value)}>
          {moodOptions.map((mood) => (
            <option key={mood} value={mood}>
              {mood}
            </option>
          ))}
        </select>
      </label>

      <label>
        Energy target
        <div className="energy-row">
          <input
            type="range"
            min="10"
            max="100"
            step="1"
            value={energyTarget}
            onChange={(event) => setEnergyTarget(event.target.value)}
          />
          <span className="range-value">{energyTarget}</span>
        </div>
      </label>

      <div>
        <span className="field-label">Taste tags</span>
        <div className="chip-wrap">
          {genreOptions.map((genre) => (
            <button
              key={genre}
              type="button"
              className={`chip ${favoriteGenres.includes(genre) ? "chip-active" : ""}`}
              onClick={() => toggleGenre(genre)}
            >
              {genre}
            </button>
          ))}
        </div>
      </div>
    </form>
  );
}
