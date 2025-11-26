// src/App.jsx
import { useState, useEffect } from 'react';
import './App.css';
import AnimeCard from './components/AnimeCard';
import { getTopAnime, enrichAnimeList, fetchRecommendations } from './services/api';

function App() {
  const [query, setQuery] = useState("");
  const [animeList, setAnimeList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Load Top Anime on startup (equivalent to initState)
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    const topAnime = getTopAnime();
    const enriched = await enrichAnimeList(topAnime);
    setAnimeList(enriched);
    setLoading(false);
  };

  const handleSearch = async () => {
    if (!query) return;

    setLoading(true);
    setError("");
    setAnimeList([]); // Clear current list while loading

    const result = await fetchRecommendations(query);

    if (result.success) {
      const enriched = await enrichAnimeList(result.data);
      setAnimeList(enriched);
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  return (
    <div className="app-container">
      <header>
        <h1>Anime Recommendation</h1>
      </header>

      <main>
        <div className="search-box">
          <input
            type="text"
            placeholder="Enter Anime Name"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <button onClick={handleSearch} disabled={loading}>
            {loading ? "..." : "Get Recommendations"}
          </button>
        </div>

        {loading && <div className="loader">Loading...</div>}
        
        {error && <div className="error-msg">{error}</div>}

        {!loading && !error && animeList.length > 0 && (
          <div className="anime-list">
            {animeList.map((anime, index) => (
              <AnimeCard
                key={index}
                name={anime.name}
                rating={anime.rating}
                episodes={anime.episodes}
                imageUrl={anime.imageUrl}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;