import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Compass, Film, Sparkles, Star } from 'lucide-react';
import { api } from '../services/api';
import MovieCard from '../components/MovieCard';
import ArtistStorySection from '../components/ArtistStorySection';
import { InkwellScrollComic } from '@/components/ui/inkwell-scroll-comic';

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [acclaimed, setAcclaimed] = useState([]);
  const [filters, setFilters] = useState(null);
  const [counts, setCounts] = useState(null);
  const [spotlightIdx, setSpotlightIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadHome() {
      try {
        const [featRes, allRes, filterRes, analyticsRes] = await Promise.all([
          api.getMovies({ featured: '1', sort: 'rating_desc', limit: 12 }),
          api.getMovies({ sort: 'rating_desc', limit: 18 }),
          api.getFilters(),
          api.getAnalytics()
        ]);
        if (!active) return;
        const featList = featRes.movies || [];
        const featIds = new Set(featList.map((m) => m.movie_id));
        setFeatured(featList);
        setAcclaimed((allRes.movies || []).filter((m) => !featIds.has(m.movie_id)).slice(0, 8));
        setFilters(filterRes);
        setCounts(analyticsRes.counts);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHome();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (featured.length <= 1) return;
    const timer = setInterval(() => {
      setSpotlightIdx((prev) => (prev + 1) % Math.min(featured.length, 5));
    }, 5500);
    return () => clearInterval(timer);
  }, [featured.length]);

  const spotlightList = featured.slice(0, 5);
  const currentSpotlight = spotlightList[spotlightIdx];

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container hero-grid">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
          >
            <span className="eyebrow">
              <Sparkles size={14} /> Relational Cinema Discovery
            </span>
            <h1 className="display-title hero-title">
              Every Great Film Leaves a <em>Signature</em>
            </h1>
            <p className="hero-desc">
              Explore a curated world of cinema powered by normalized MySQL relationships. Discover how directors,
              actors, cinematographers, music, languages and genres connect across extraordinary films.
            </p>

            <div className="hero-cta-row">
              <Link to="/discover" className="btn btn-gold">
                <Compass size={17} /> Explore Catalog
              </Link>
              <Link to="/analytics" className="btn btn-ghost">
                View SQL Analytics <ArrowRight size={16} />
              </Link>
            </div>

            {counts && (
              <div className="hero-stats">
                <div>
                  <div className="hero-stat-val">{counts.total_movies}</div>
                  <div className="hero-stat-lbl">Total Movies</div>
                </div>
                <div>
                  <div className="hero-stat-val">{counts.total_directors}</div>
                  <div className="hero-stat-lbl">Directors</div>
                </div>
                <div>
                  <div className="hero-stat-val">{counts.total_artists}</div>
                  <div className="hero-stat-lbl">Cast &amp; Creators</div>
                </div>
                <div>
                  <div className="hero-stat-val">{counts.avg_movie_rating}</div>
                  <div className="hero-stat-lbl">Avg Rating</div>
                </div>
              </div>
            )}
          </motion.div>

          {/* Featured Spotlight Carousel */}
          <div>
            {currentSpotlight ? (
              <div className="spotlight-card">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentSpotlight.movie_id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35 }}
                  >
                    <Link to={`/movies/${currentSpotlight.movie_id}`}>
                      <div className="spotlight-poster-wrap">
                        <img
                          src={currentSpotlight.poster_url}
                          alt={currentSpotlight.title}
                        />
                        <span className="spotlight-badge">
                          Featured • {currentSpotlight.release_year}
                        </span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                        <div>
                          <h2 className="display-title" style={{ fontSize: '1.85rem' }}>
                            {currentSpotlight.title}
                          </h2>
                          <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem' }}>
                            {currentSpotlight.language} • {currentSpotlight.country} • {currentSpotlight.genres}
                          </p>
                        </div>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            padding: '0.38rem 0.78rem',
                            borderRadius: '999px',
                            background: 'var(--gold-soft)',
                            border: '1px solid var(--border-gold)',
                            color: 'var(--gold-light)',
                            fontWeight: 700
                          }}
                        >
                          <Star size={14} fill="#B18A48" color="#B18A48" />
                          {Number(currentSpotlight.rating).toFixed(1)}
                        </span>
                      </div>
                    </Link>
                  </motion.div>
                </AnimatePresence>

                <div className="spotlight-dots" aria-label="Spotlight slides">
                  {spotlightList.map((m, idx) => (
                    <button
                      key={m.movie_id}
                      type="button"
                      className={`spotlight-dot ${idx === spotlightIdx ? 'active' : ''}`}
                      onClick={() => setSpotlightIdx(idx)}
                      aria-label={`Show ${m.title}`}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <div className="skeleton-card" />
            )}
          </div>
        </div>
      </section>

      {/* Genre Quick Strip */}
      {filters?.genres && (
        <section className="container" style={{ paddingBottom: '1rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginRight: '0.4rem' }}>
              Genres:
            </span>
            {filters.genres.map((g) => (
              <Link
                key={g.genre_id}
                to={`/discover?genre=${encodeURIComponent(g.genre_name)}`}
                className="genre-pill"
                style={{ padding: '0.36rem 0.85rem', fontSize: '0.8rem' }}
              >
                {g.genre_name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Masterpieces */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">
                <Film size={14} /> Curated Selection
              </span>
              <h2 className="display-title section-title">Featured Masterpieces</h2>
            </div>
            <Link to="/discover" className="btn btn-ghost btn-sm">
              Browse All {counts?.total_movies || ''} Films <ArrowRight size={15} />
            </Link>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          {loading ? (
            <div className="skeleton-grid">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="skeleton-card" />
              ))}
            </div>
          ) : (
            <div className="movie-grid">
              {featured.map((movie, idx) => (
                <MovieCard key={movie.movie_id} movie={movie} index={idx} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Interactive Scroll-Driven Cinema Reel (InkwellScrollComic) */}
      <section className="section" style={{ paddingTop: '1rem', paddingBottom: '1rem' }}>
        <div className="container" style={{ marginBottom: '1.5rem' }}>
          <span className="eyebrow">
            <Sparkles size={14} /> Interactive Cinema Reel
          </span>
          <h2 className="display-title section-title">Anatomy of a Film</h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '58ch', fontSize: '0.94rem', marginTop: '0.35rem' }}>
            Scroll inside the interactive reel below to experience how vision, performance, and musical score converge inside CineMatch.
          </p>
        </div>
        <InkwellScrollComic height="min(82svh, 680px)" />
      </section>

      {/* The Five Crafts of Cinema */}
      <ArtistStorySection artistsByType={filters?.artistsByType} />

      {/* Additional Acclaimed Collection */}
      {acclaimed.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-header">
              <div>
                <span className="eyebrow">
                  <Star size={14} /> Archive Highlights
                </span>
                <h2 className="display-title section-title">Essential World &amp; Indian Cinema</h2>
              </div>
              <Link to="/discover?sort=rating_desc" className="btn btn-ghost btn-sm">
                Full Archive <ArrowRight size={15} />
              </Link>
            </div>
            <div className="movie-grid">
              {acclaimed.map((movie, idx) => (
                <MovieCard key={movie.movie_id} movie={movie} index={idx} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
