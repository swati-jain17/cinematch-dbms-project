import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BarChart3, Clapperboard, Database, Globe, Layers, Star, TrendingUp, Users } from 'lucide-react';
import { api } from '../services/api';

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getAnalytics()
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="container section">
        <div className="skeleton-card" style={{ height: '380px' }} />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="container section">
        <div className="alert alert-error">{error || 'Unable to load analytics.'}</div>
      </div>
    );
  }

  const {
    counts,
    genreStats,
    languageStats,
    artistTypeStats,
    directorStats = [],
    actorStats = [],
    releaseTrends = [],
    aboveAverageMovies
  } = data;

  const maxGenreCount = Math.max(...genreStats.map((g) => g.total_movies), 1);
  const maxDecadeCount = Math.max(...releaseTrends.map((d) => d.total_movies), 1);

  return (
    <div className="container section">
      <div className="section-header">
        <div>
          <span className="eyebrow">
            <Database size={14} /> Live MySQL Views &amp; Aggregates
          </span>
          <h1 className="display-title section-title">Database Statistics &amp; Analytics</h1>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-card-value">{counts.total_movies}</div>
          <div className="stat-card-label">Total Movies</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-value">{counts.total_directors}</div>
          <div className="stat-card-label">Directors</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-value">{counts.total_artists}</div>
          <div className="stat-card-label">Registered Artists</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-value">{counts.total_genres}</div>
          <div className="stat-card-label">Genres</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-value">{counts.avg_movie_rating}</div>
          <div className="stat-card-label">Mean Catalog Rating</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-value">{counts.total_reviews}</div>
          <div className="stat-card-label">Audience Reviews</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        {/* Genre Stats from v_genre_stats View */}
        <section className="panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.1rem' }}>
            <BarChart3 size={18} color="#B18A48" />
            <h2 className="display-title" style={{ fontSize: '1.7rem' }}>Genre Distribution (v_genre_stats)</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {genreStats.map((g, i) => {
              const pct = Math.round((g.total_movies / maxGenreCount) * 100);
              return (
                <div key={g.genre_name}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', marginBottom: '0.3rem' }}>
                    <Link to={`/discover?genre=${encodeURIComponent(g.genre_name)}`} style={{ fontWeight: 600 }}>
                      {g.genre_name}
                    </Link>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {g.total_movies} films • ★ {g.avg_rating ?? '—'}
                    </span>
                  </div>
                  <div style={{ height: '8px', borderRadius: '99px', background: 'rgba(231,216,185,0.08)', overflow: 'hidden' }}>
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${pct}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: i * 0.03 }}
                      style={{
                        height: '100%',
                        borderRadius: '99px',
                        background: 'linear-gradient(90deg, var(--crimson), var(--gold))'
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Language & Release Trends */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <section className="panel">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <Globe size={18} color="#B18A48" />
              <h2 className="display-title" style={{ fontSize: '1.7rem' }}>Movies by Language (GROUP BY)</h2>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Language</th>
                    <th>Movies</th>
                    <th>Avg Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {languageStats.map((row) => (
                    <tr key={row.language}>
                      <td>
                        <Link to={`/discover?language=${encodeURIComponent(row.language)}`}>{row.language}</Link>
                      </td>
                      <td>{row.total_movies}</td>
                      <td style={{ color: 'var(--gold-light)' }}>★ {row.avg_rating}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="panel">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <TrendingUp size={18} color="#B18A48" />
              <h2 className="display-title" style={{ fontSize: '1.7rem' }}>Release Era Trends</h2>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
              {releaseTrends.map((d) => {
                const pct = Math.round((d.total_movies / maxDecadeCount) * 100);
                return (
                  <div key={d.decade}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: '0.25rem' }}>
                      <strong>{d.decade}</strong>
                      <span style={{ color: 'var(--text-secondary)' }}>{d.total_movies} films • ★ {d.avg_rating}</span>
                    </div>
                    <div style={{ height: '7px', borderRadius: '99px', background: 'rgba(231,216,185,0.08)', overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: 'var(--gold)' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="panel">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <Layers size={18} color="#B18A48" />
              <h2 className="display-title" style={{ fontSize: '1.7rem' }}>Artist Roles (GROUP BY)</h2>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.7rem' }}>
              {artistTypeStats.map((a) => (
                <div
                  key={a.artist_type}
                  style={{
                    flex: '1 1 110px',
                    padding: '0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(231,216,185,0.04)',
                    border: '1px solid var(--border-subtle)'
                  }}
                >
                  <div style={{ fontSize: '1.45rem', fontWeight: 700, color: 'var(--gold-light)', fontFamily: 'var(--font-display)' }}>
                    {a.total_artists}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{a.artist_type}s</div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Director Film Counts & Actor Appearances */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <section className="panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <Clapperboard size={18} color="#B18A48" />
            <h2 className="display-title" style={{ fontSize: '1.7rem' }}>Top Directors (JOIN + GROUP BY)</h2>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Director</th>
                  <th>Films</th>
                  <th>Avg Rating</th>
                </tr>
              </thead>
              <tbody>
                {directorStats.map((d) => (
                  <tr key={d.artist_id}>
                    <td>
                      <Link to={`/discover?director=${encodeURIComponent(d.artist_name)}`} style={{ fontWeight: 600 }}>
                        {d.artist_name}
                      </Link>
                    </td>
                    <td>{d.film_count}</td>
                    <td style={{ color: 'var(--gold-light)' }}>★ {d.avg_rating}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <Users size={18} color="#B18A48" />
            <h2 className="display-title" style={{ fontSize: '1.7rem' }}>Featured Cast Appearances</h2>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Performer</th>
                  <th>Role</th>
                  <th>Films</th>
                  <th>Avg Rating</th>
                </tr>
              </thead>
              <tbody>
                {actorStats.map((a) => (
                  <tr key={a.artist_id}>
                    <td>
                      <Link
                        to={`/discover?${a.artist_type.toLowerCase()}=${encodeURIComponent(a.artist_name)}`}
                        style={{ fontWeight: 600 }}
                      >
                        {a.artist_name}
                      </Link>
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>{a.artist_type}</td>
                    <td>{a.film_count}</td>
                    <td style={{ color: 'var(--gold-light)' }}>★ {a.avg_rating}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Subquery Table: Above-Average Movies */}
      <section className="panel">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <Star size={18} color="#B18A48" />
          <h2 className="display-title" style={{ fontSize: '1.7rem' }}>
            Above-Average Films (SQL Subquery on View v_movie_summary)
          </h2>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Year</th>
                <th>Language</th>
                <th>Genres</th>
                <th>Rating</th>
              </tr>
            </thead>
            <tbody>
              {aboveAverageMovies.map((m) => (
                <tr key={m.movie_id}>
                  <td>
                    <Link to={`/movies/${m.movie_id}`} style={{ fontWeight: 600, color: 'var(--gold-light)' }}>
                      {m.title}
                    </Link>
                  </td>
                  <td>{m.release_year}</td>
                  <td>{m.language}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{m.genres}</td>
                  <td style={{ fontWeight: 700 }}>★ {Number(m.rating).toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
