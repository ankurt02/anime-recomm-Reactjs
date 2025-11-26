// src/services/api.js

const JIKAN_API = "https://api.jikan.moe/v4/anime";
const FLASK_API = "https://ankurt02-anime-recommender-api.hf.space/recommend";

// Helper to pause execution
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// 1. Get Image from Jikan (With Retry Logic)
export const fetchAnimeImage = async (animeName, retries = 3) => {
  const url = `${JIKAN_API}?q=${encodeURIComponent(animeName)}&limit=1`;
  
  try {
    const response = await fetch(url);

    // If we hit the rate limit (Status 429), wait and try again
    if (response.status === 429 && retries > 0) {
      console.warn(`Rate limit hit for ${animeName}. Retrying...`);
      await delay(1000); // Wait 1 second
      return fetchAnimeImage(animeName, retries - 1); // Recursive retry
    }

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const data = await response.json();
    if (data.data && data.data.length > 0) {
      return data.data[0].images.jpg.image_url;
    }
  } catch (error) {
    console.error(`Error fetching image for ${animeName}:`, error);
  }
  return null;
};

// 2. Fetch Recommendations from your Flask App
export const fetchRecommendations = async (title) => {
  try {
    const response = await fetch(FLASK_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: title }),
    });

    const data = await response.json();

    if (response.ok) {
      return { success: true, data: data.recommendations };
    } else {
      return { success: false, error: data.error || "Unknown error" };
    }
  } catch (error) {
    return { success: false, error: "Failed to connect to server." };
  }
};

// 3. Enrich List with Images
export const enrichAnimeList = async (animeList) => {
  const enrichedList = [];
  
  for (const anime of animeList) {
    const cleanAnime = {
        name: anime.Name || anime.name,
        rating: anime['Rating Score'] || anime.rating,
        episodes: anime.Episodes || anime.episodes
    };

    const imageUrl = await fetchAnimeImage(cleanAnime.name);
    enrichedList.push({ ...cleanAnime, imageUrl });
    
    // Increased delay to 600ms to be safer with rate limits
    await delay(600); 
  }
  return enrichedList;
};

// 4. Hardcoded Top Anime (Initial State)
export const getTopAnime = () => [
  { name: "Naruto Shippuden", rating: 8.7, episodes: 500 },
  { name: "Bleach", rating: 8.1, episodes: 366 },
  { name: "One-Piece", rating: 8.6, episodes: 1000 },
  { name: "Attack on Titan", rating: 9.0, episodes: 75 },
  { name: "Fullmetal Alchemist: Brotherhood", rating: 9.2, episodes: 64 },
  { name: "Tokyo Ghoul", rating: 7.8, episodes: 48 },
  { name: "Death Note", rating: 9.0, episodes: 37 },
  { name: "My Hero Academia", rating: 8.0, episodes: 113 },
  { name: "Sword Art Online", rating: 7.6, episodes: 96 },
  { name: "Demon Slayer", rating: 8.7, episodes: 44 },
  { name: "One-Punch Man", rating: 8.8, episodes: 24 },
];