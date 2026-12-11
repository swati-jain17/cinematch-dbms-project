import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Clock,
  ExternalLink,
  Globe,
  MessageSquare,
  Sparkles,
  Star,
  Trash2,
  Users
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import MovieCard from '../components/MovieCard';

export default function MovieDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, watchlistIds, toggleWatchlist } = useAuth();

  const [data, setData] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [userRating, setUserRating] = useState(9);
  const [reviewText, setReviewText] = useState('');
  const [reviewStatus, setReviewStatus] = useState({ type: '', msg: '' });
  const [submitting, setSubmitting] = useState(false);

  const loadMovieData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [detailRes, recRes, revRes] = await Promise.all([
        api.getMovie(id),
        api.getRecommendations(id),
        api.getReviews(id)
      ]);
      setData(detailRes);
      setRecommendations(recRes.recommendations || []);
      setReviews(revRes.reviews || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadMovieData();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [loadMovieData]);

  const handleWatchlist = async () => {
    if (!data?.movie) return;
    try {
      await toggleWatchlist(data.movie.movie_id);
    } catch (err) {
      if (err.message === 'AUTH_REQUIRED') navigate('/auth');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/auth');
      return;
    }
    setSubmitting(true);
    setReviewStatus({ type: '', msg: '' });
    try {
      await api.saveReview({
        movie_id: Number(id),
        user_rating: Number(userRating),
        review_text: reviewText
      });
      setReviewText('');
      setReviewStatus({ type: 'success', msg: 'Your review has been saved.' });
      const [detailRes, revRes] = await Promise.all([api.getMovie(id), api.getReviews(id)]);
      setData(detailRes);
      setReviews(revRes.reviews || []);
    } catch (err) {
      setReviewStatus({ type: 'error', msg: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await api.deleteReview(reviewId);
      const [detailRes, revRes] = await Promise.all([api.getMovie(id), api.getReviews(id)]);
      setData(detailRes);
      setReviews(revRes.reviews || []);
    } catch (err) {
      setReviewStatus({ type: 'error', msg: err.message });
    }
  };

  if (loading) {
    return (
      <div className="container section">
        <div className="skeleton-card" style={{ height: '440px' }} />
      </div>
    );
  }

  if (error || !data?.movie) {
    return (
      <div className="container section">
        <div className="alert alert-error">{error || 'Movie not found.'}</div>
        <Link to="/discover" className="btn btn-ghost btn-sm">
          <ArrowLeft size={15} /> Back to Discover
        </Link>
      </div>
    );
  }

  const { movie, genres, artists, reviewStats } = data;
  const isSaved = watchlistIds.has(movie.movie_id);

  return (
    <div className="container section">
      <Link to="/discover" className="btn btn-ghost btn-sm" style={{ marginBottom: '1.5rem' }}>
        <ArrowLeft size={15} /> Back to Catalog
      </Link>

      {/* Hero Detail Card */}
      <motion.div
        className="panel"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '2.2rem',
          alignItems: 'start',
          marginBottom: '2.5rem'
        }}
      >
        <div
          style={{
            maxWidth: '340px',
            width: '100%',
            aspectRatio: '2 / 3',
            borderRadius: 'var(--radius-md)',
            overflow: 'hidden',
            border: '1px solid var(--border-gold)',
            margin: '0 auto'
          }}
        >
          <img
            src={movie.poster_url}
            alt={movie.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
            {movie.is_featured ? (
              <span className="genre-pill" style={{ borderColor: 'var(--border-gold)', color: 'var(--gold-light)' }}>
                Featured Selection
              </span>
            ) : null}
            {movie.movie_type && <span className="genre-pill">{movie.movie_type}</span>}
            {genres.map((g) => (
              <Link
                key={g.genre_id}
                to={`/discover?genre=${encodeURIComponent(g.genre_name)}`}
                className="genre-pill"
              >
                {g.genre_name}
              </Link>
            ))}
          </div>

          <h1 className="display-title" style={{ fontSize: 'clamp(2.3rem, 4vw, 3.4rem)' }}>
            {movie.title}
          </h1>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--gold-light)', fontWeight: 700 }}>
              <Star size={16} fill="#d4af37" color="#d4af37" />
              {movie.rating !== null ? Number(movie.rating).toFixed(1) : 'N/A'} / 10
            </span>
            <span>{movie.release_year}</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <Globe size={15} /> {movie.language} ({movie.country})
            </span>
            {movie.duration && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <Clock size={15} /> {movie.duration} mins
              </span>
            )}
          </div>

          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: 1.7 }}>
            {movie.description || 'No synopsis available for this film.'}
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', marginTop: '0.5rem' }}>
            <button
              type="button"
              className={`btn ${isSaved ? 'btn-crimson' : 'btn-gold'}`}
              onClick={handleWatchlist}
            >
              {isSaved ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}
              {isSaved ? 'Saved in Watchlist' : 'Add to Watchlist'}
            </button>

            {movie.trailer_url && (
              <a
                href={movie.trailer_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost"
              >
                Watch Trailer <ExternalLink size={15} />
              </a>
            )}
          </div>

          {/* Cast & Crew */}
          <div style={{ marginTop: '1rem', paddingTop: '1.2rem', borderTop: '1px solid var(--border-subtle)' }}>
            <div className="eyebrow" style={{ marginBottom: '0.8rem' }}>
              <Users size={14} /> Cast &amp; Creative Team
            </div>
            {artists.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>No cast records linked yet.</p>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(195px, 1fr))', gap: '0.75rem' }}>
                {artists.map((a) => (
                  <Link
                    key={`${a.artist_id}-${a.role || a.artist_type}`}
                    to={`/discover?${a.artist_type.toLowerCase()}=${encodeURIComponent(a.artist_name)}`}
                    style={{
                      padding: '0.7rem 0.9rem',
                      borderRadius: 'var(--radius-sm)',
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid var(--border-subtle)'
                    }}
                  >
                    <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.09em', color: 'var(--gold)' }}>
                      {a.artist_type}
                    </div>
                    <div style={{ fontWeight: 600, fontSize: '0.94rem' }}>{a.artist_name}</div>
                    {a.role && <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>as {a.role}</div>}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* SQL Recommendations */}
      <section style={{ marginBottom: '3rem' }}>
        <div className="section-header">
          <div>
            <span className="eyebrow">
              <Sparkles size={14} /> SQL Similarity Engine
            </span>
            <h2 className="display-title section-title">Recommended Because You Viewed {movie.title}</h2>
          </div>
        </div>

        {recommendations.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No similar films found based on shared genres or artists.</p>
        ) : (
          <div className="movie-grid">
            {recommendations.map((rec, idx) => (
              <div key={rec.movie_id} style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                <MovieCard movie={rec} index={idx} />
                <div style={{ fontSize: '0.76rem', color: 'var(--gold-light)', paddingLeft: '0.25rem' }}>
                  SQL Match: {rec.shared_genres} shared genre{rec.shared_genres === 1 ? '' : 's'}
                  {rec.shared_artists > 0 ? ` • ${rec.shared_artists} shared artist${rec.shared_artists === 1 ? '' : 's'}` : ''}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Reviews & Ratings */}
      <section className="panel">
        <div className="section-header" style={{ marginBottom: '1.25rem' }}>
          <div>
            <span className="eyebrow">
              <MessageSquare size={14} /> Community Perspectives
            </span>
            <h2 className="display-title" style={{ fontSize: '2rem', marginTop: '0.3rem' }}>
              Audience Reviews ({reviewStats?.review_count || 0})
            </h2>
          </div>
          {reviewStats?.avg_user_rating && (
            <div style={{ fontSize: '0.95rem', color: 'var(--gold-light)' }}>
              Avg Community Score: <strong>{reviewStats.avg_user_rating} / 10</strong>
            </div>
          )}
        </div>

        {reviewStatus.msg && (
          <div className={`alert ${reviewStatus.type === 'error' ? 'alert-error' : 'alert-success'}`}>
            {reviewStatus.msg}
          </div>
        )}

        <form
          onSubmit={handleReviewSubmit}
          style={{
            display: 'grid',
            gap: '0.9rem',
            marginBottom: '1.8rem',
            paddingBottom: '1.5rem',
            borderBottom: '1px solid var(--border-subtle)'
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
            <label className="field-label" htmlFor="rev-rating">Your Rating (1–10):</label>
            <select
              id="rev-rating"
              className="select"
              style={{ width: '120px' }}
              value={userRating}
              onChange={(e) => setUserRating(Number(e.target.value))}
            >
              {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{n} / 10</option>
              ))}
            </select>
          </div>

          <textarea
            className="textarea"
            rows={3}
            placeholder={user ? 'Share your thoughts on direction, performances, or score...' : 'Sign in to write a review...'}
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            required
          />

          <div>
            <button type="submit" className="btn btn-gold btn-sm" disabled={submitting}>
              {user ? (submitting ? 'Saving...' : 'Publish Review') : 'Sign In to Review'}
            </button>
          </div>
        </form>

        {reviews.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No audience reviews yet. Be the first to review {movie.title}.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {reviews.map((rev) => (
              <div
                key={rev.review_id}
                style={{
                  padding: '1rem 1.15rem',
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid var(--border-subtle)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                    <strong>{rev.reviewer_name}</strong>
                    <span className="genre-pill" style={{ color: 'var(--gold-light)', borderColor: 'var(--border-gold)' }}>
                      ★ {rev.user_rating}/10
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {new Date(rev.review_date).toLocaleDateString()}
                    </span>
                    {(user?.user_id === rev.user_id || user?.role === 'admin') && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => handleDeleteReview(rev.review_id)}
                        title="Delete review"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>{rev.review_text}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
