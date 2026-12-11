import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Compass } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import MovieCard from '../components/MovieCard';

export default function WatchlistPage() {
  const { user, watchlistIds } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    api
      .getWatchlist()
      .then((res) => {
        if (active) setItems(res.watchlist || []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user, watchlistIds]);

  if (!user) {
    return (
      <div className="container section">
        <div className="panel" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
          <h1 className="display-title" style={{ fontSize: '2.2rem', marginBottom: '0.6rem' }}>
            Sign In to View Your Watchlist
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
            Save films to your personal MySQL watchlist and access them anytime.
          </p>
          <Link to="/auth" className="btn btn-gold">Sign In</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container section">
      <div className="section-header">
        <div>
          <span className="eyebrow">
            <Bookmark size={14} /> Personal Collection
          </span>
          <h1 className="display-title section-title">My Watchlist</h1>
        </div>
        <span style={{ color: 'var(--text-secondary)' }}>{items.length} saved</span>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="skeleton-grid">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton-card" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="panel" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
          <h3 className="display-title" style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>
            Your Watchlist Is Empty
          </h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
            Explore the catalog and tap the bookmark icon on any film to save it here.
          </p>
          <Link to="/discover" className="btn btn-gold btn-sm">
            <Compass size={15} /> Discover Films
          </Link>
        </div>
      ) : (
        <div className="movie-grid">
          {items.map((movie, idx) => (
            <MovieCard key={movie.movie_id} movie={movie} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
}
