import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bookmark, BookmarkCheck, Clock, Star } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function MovieCard({ movie, index = 0 }) {
  const { watchlistIds, toggleWatchlist } = useAuth();
  const [imgError, setImgError] = useState(false);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const isSaved = watchlistIds.has(movie.movie_id);
  const genreList = movie.genres ? movie.genres.split(',').map((g) => g.trim()).filter(Boolean) : [];

  const handleWatchlistClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (busy) return;
    setBusy(true);
    try {
      await toggleWatchlist(movie.movie_id);
    } catch (err) {
      if (err.message === 'AUTH_REQUIRED') {
        navigate('/auth');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <motion.article
      className="movie-card"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.38, delay: Math.min(index * 0.04, 0.25) }}
      whileHover={{ y: -5 }}
    >
      <Link to={`/movies/${movie.movie_id}`} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div className="movie-poster-box">
          {!imgError && movie.poster_url ? (
            <img
              src={movie.poster_url}
              alt={`${movie.title} poster`}
              loading="lazy"
              onError={() => setImgError(true)}
            />
          ) : (
            <div
              style={{
                width: '100%',
                height: '100%',
                display: 'grid',
                placeItems: 'center',
                padding: '1.5rem',
                textAlign: 'center',
                background: 'linear-gradient(150deg, #1b1126, #0d0e15)'
              }}
            >
              <span className="display-title" style={{ fontSize: '1.6rem', color: 'var(--gold-light)' }}>
                {movie.title}
              </span>
            </div>
          )}
          <div className="movie-poster-overlay" />

          {movie.rating !== null && movie.rating !== undefined && (
            <span className="rating-pill">
              <Star size={12} fill="#d4af37" color="#d4af37" />
              {Number(movie.rating).toFixed(1)}
            </span>
          )}

          <button
            type="button"
            className={`watchlist-fab ${isSaved ? 'saved' : ''}`}
            onClick={handleWatchlistClick}
            title={isSaved ? 'Remove from Watchlist' : 'Add to Watchlist'}
            aria-label={isSaved ? 'Remove from Watchlist' : 'Add to Watchlist'}
          >
            {isSaved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
          </button>
        </div>

        <div className="movie-card-body">
          <h3 className="movie-card-title">{movie.title}</h3>
          <div className="movie-card-meta" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <span>{movie.release_year}</span>
            <span>•</span>
            <span>{movie.language}</span>
            {movie.duration && (
              <>
                <span>•</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                  <Clock size={12} /> {movie.duration}m
                </span>
              </>
            )}
          </div>

          {genreList.length > 0 && (
            <div className="genre-tags">
              {genreList.slice(0, 3).map((g) => (
                <span key={g} className="genre-pill">{g}</span>
              ))}
            </div>
          )}
        </div>
      </Link>
    </motion.article>
  );
}
