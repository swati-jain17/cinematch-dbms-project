import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, RotateCcw, Search } from 'lucide-react';
import { api } from '../services/api';
import MovieCard from '../components/MovieCard';

const INITIAL_FILTERS = {
  search: '',
  genre: '',
  director: '',
  actor: '',
  actress: '',
  singer: '',
  musician: '',
  language: '',
  country: '',
  year: '',
  minRating: '',
  sort: 'rating_desc'
};

export default function DiscoverPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filterOptions, setFilterOptions] = useState(null);
  const [movies, setMovies] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [queryState, setQueryState] = useState(() => {
    const next = { ...INITIAL_FILTERS };
    Object.keys(INITIAL_FILTERS).forEach((k) => {
      const val = searchParams.get(k);
      if (val) next[k] = val;
    });
    return next;
  });

  useEffect(() => {
    const next = { ...INITIAL_FILTERS };
    Object.keys(INITIAL_FILTERS).forEach((k) => {
      const val = searchParams.get(k);
      if (val) next[k] = val;
    });
    setQueryState(next);
  }, [searchParams]);

  useEffect(() => {
    api.getFilters().then(setFilterOptions).catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    async function fetchMovies() {
      setLoading(true);
      setError('');
      try {
        const res = await api.getMovies({ ...queryState, limit: 60 });
        if (!active) return;
        setMovies(res.movies || []);
        setTotal(res.total || 0);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchMovies();
    return () => {
      active = false;
    };
  }, [queryState]);

  const updateFilter = (key, value) => {
    const next = { ...queryState, [key]: value };
    setQueryState(next);
    const params = {};
    Object.entries(next).forEach(([k, v]) => {
      if (v && !(k === 'sort' && v === 'rating_desc')) params[k] = v;
    });
    setSearchParams(params);
  };

  const resetAll = () => {
    setQueryState(INITIAL_FILTERS);
    setSearchParams({});
  };

  return (
    <div className="container section">
      <div className="section-header">
        <div>
          <span className="eyebrow">
            <Filter size={14} /> Multi-Attribute SQL Search
          </span>
          <h1 className="display-title section-title">Discover Cinema</h1>
        </div>
        <span style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
          Showing <strong>{movies.length}</strong> of <strong>{total}</strong> films
        </span>
      </div>

      <div className="discover-layout">
        <aside className="filter-panel" aria-label="Movie Filters">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: '0.95rem' }}>Refine Results</strong>
            <button type="button" className="btn btn-ghost btn-sm" onClick={resetAll}>
              <RotateCcw size={13} /> Reset
            </button>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="f-search">Search Title / Artist</label>
            <div style={{ position: 'relative' }}>
              <Search
                size={14}
                style={{ position: 'absolute', left: '0.7rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
              />
              <input
                id="f-search"
                className="input"
                style={{ paddingLeft: '2.1rem' }}
                placeholder="e.g. Inception, Nolan..."
                value={queryState.search}
                onChange={(e) => updateFilter('search', e.target.value)}
              />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="f-genre">Genre</label>
            <select id="f-genre" className="select" value={queryState.genre} onChange={(e) => updateFilter('genre', e.target.value)}>
              <option value="">All Genres</option>
              {filterOptions?.genres?.map((g) => (
                <option key={g.genre_id} value={g.genre_name}>{g.genre_name}</option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="f-director">Director</label>
            <select id="f-director" className="select" value={queryState.director} onChange={(e) => updateFilter('director', e.target.value)}>
              <option value="">All Directors</option>
              {filterOptions?.artistsByType?.Director?.map((a) => (
                <option key={a.artist_id} value={a.artist_name}>{a.artist_name}</option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="f-actor">Actor</label>
            <select id="f-actor" className="select" value={queryState.actor} onChange={(e) => updateFilter('actor', e.target.value)}>
              <option value="">All Actors</option>
              {filterOptions?.artistsByType?.Actor?.map((a) => (
                <option key={a.artist_id} value={a.artist_name}>{a.artist_name}</option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="f-actress">Actress</label>
            <select id="f-actress" className="select" value={queryState.actress} onChange={(e) => updateFilter('actress', e.target.value)}>
              <option value="">All Actresses</option>
              {filterOptions?.artistsByType?.Actress?.map((a) => (
                <option key={a.artist_id} value={a.artist_name}>{a.artist_name}</option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="f-singer">Singer</label>
            <select id="f-singer" className="select" value={queryState.singer} onChange={(e) => updateFilter('singer', e.target.value)}>
              <option value="">All Singers</option>
              {filterOptions?.artistsByType?.Singer?.map((a) => (
                <option key={a.artist_id} value={a.artist_name}>{a.artist_name}</option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="f-language">Language</label>
            <select id="f-language" className="select" value={queryState.language} onChange={(e) => updateFilter('language', e.target.value)}>
              <option value="">All Languages</option>
              {filterOptions?.languages?.map((lang) => (
                <option key={lang} value={lang}>{lang}</option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="f-country">Country</label>
            <select id="f-country" className="select" value={queryState.country} onChange={(e) => updateFilter('country', e.target.value)}>
              <option value="">All Countries</option>
              {filterOptions?.countries?.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="f-year">Release Year</label>
            <select id="f-year" className="select" value={queryState.year} onChange={(e) => updateFilter('year', e.target.value)}>
              <option value="">All Years</option>
              {filterOptions?.years?.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="f-rating">Minimum Rating</label>
            <select id="f-rating" className="select" value={queryState.minRating} onChange={(e) => updateFilter('minRating', e.target.value)}>
              <option value="">Any Rating</option>
              <option value="8.5">8.5+ Masterpieces</option>
              <option value="8.0">8.0+ Acclaimed</option>
              <option value="7.5">7.5+ Recommended</option>
              <option value="7.0">7.0+ Good</option>
            </select>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="f-sort">Sort By</label>
            <select id="f-sort" className="select" value={queryState.sort} onChange={(e) => updateFilter('sort', e.target.value)}>
              <option value="rating_desc">Highest Rated</option>
              <option value="rating_asc">Lowest Rated</option>
              <option value="year_desc">Newest First</option>
              <option value="year_asc">Oldest First</option>
              <option value="title_asc">Title (A–Z)</option>
            </select>
          </div>
        </aside>

        <div>
          {error && <div className="alert alert-error">{error}</div>}
          {loading ? (
            <div className="skeleton-grid">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="skeleton-card" />
              ))}
            </div>
          ) : movies.length === 0 ? (
            <div className="panel" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
              <h3 className="display-title" style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>
                No Matching Films Found
              </h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1.2rem' }}>
                Try clearing one or more filters to broaden your SQL query.
              </p>
              <button type="button" className="btn btn-gold btn-sm" onClick={resetAll}>
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="movie-grid">
              {movies.map((movie, idx) => (
                <MovieCard key={movie.movie_id} movie={movie} index={idx} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
