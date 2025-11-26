import React from 'react';

const AnimeCard = ({ name, rating, episodes, imageUrl }) => {
  return (
    <div className="anime-card">
      <div className="image-container">
        {imageUrl ? (
          <img 
            src={imageUrl} 
            alt={name} 
            className="anime-image"
            onError={(e) => {
              e.target.onerror = null; 
              e.target.src = "https://placehold.co/90x120?text=No+Img"; // Better placeholder service
            }}
          />
        ) : (
           // Fallback if no URL is provided at all
          <div className="anime-image-placeholder">
             <span>No Image</span>
          </div>
        )}
      </div>
      
      <div className="info-container">
        <h3 className="anime-title">{name}</h3>
        <div className="anime-stats">
          <p>Rating: ⭐ {Number(rating).toFixed(1)}</p>
          <p>Episodes: {episodes}</p>
        </div>
      </div>
    </div>
  );
};

export default AnimeCard;