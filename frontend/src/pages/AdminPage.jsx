import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Plus, Shield, Trash2, Users } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

const EMPTY_FORM = {
  title: '',
  description: '',
  release_year: new Date().getFullYear(),
  language: 'English',
  country: 'USA',
  duration: 120,
  rating: 8.0,
  poster_url: '',
  trailer_url: '',
  movie_type: '',
  is_featured: false,
  genre_ids: []
};

export default function AdminPage() {
  const { user } = useAuth();
  const [movies, setMovies] = useState([]);
  const [genres, setGenres] = useState([]);
  const [users, setUsers] = useState([]);
  const [counts, setCounts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState({ type: '', msg: '' });

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [mRes, fRes, uRes, aRes] = await Promise.all([
        api.getMovies({ limit: 100, sort: 'year_desc' }),
        api.getFilters(),
        api.adminGetUsers(),
        api.getAnalytics()
      ]);
      setMovies(mRes.movies || []);
      setGenres(fRes.genres || []);
      setUsers(uRes.users || []);
      setCounts(aRes.counts);
    } catch (err) {
      setStatus({ type: 'error', msg: err.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === 'admin') {
      loadAdminData();
    } else {
      setLoading(false);
    }
  }, [user, loadAdminData]);

  if (!user || user.role !== 'admin') {
    return (
      <div className="container section">
        <div className="panel" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
          <h1 className="display-title" style={{ fontSize: '2.2rem', marginBottom: '0.6rem' }}>
            Admin Privileges Required
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
            Sign in with an administrator account to manage movies and inspect database records.
          </p>
          <Link to="/auth" className="btn btn-gold">Go to Sign In</Link>
        </div>
      </div>
    );
  }

  const toggleGenre = (genreId) => {
    setForm((prev) => {
      const exists = prev.genre_ids.includes(genreId);
      return {
        ...prev,
        genre_ids: exists ? prev.genre_ids.filter((id) => id !== genreId) : [...prev.genre_ids, genreId]
      };
    });
  };

  const startEdit = async (movie) => {
    setEditingId(movie.movie_id);
    setStatus({ type: '', msg: '' });
    try {
      const detail = await api.getMovie(movie.movie_id);
      const m = detail.movie;
      setForm({
        title: m.title || '',
        description: m.description || '',
        release_year: m.release_year || 2024,
        language: m.language || '',
        country: m.country || '',
        duration: m.duration || '',
        rating: m.rating ?? '',
        poster_url: m.poster_url || '',
        trailer_url: m.trailer_url || '',
        movie_type: m.movie_type || '',
        is_featured: Boolean(m.is_featured),
        genre_ids: (detail.genres || []).map((g) => g.genre_id)
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setStatus({ type: 'error', msg: err.message });
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus({ type: '', msg: '' });
    try {
      if (editingId) {
        await api.adminUpdateMovie(editingId, form);
        setStatus({ type: 'success', msg: `Updated "${form.title}" in MySQL.` });
      } else {
        await api.adminCreateMovie(form);
        setStatus({ type: 'success', msg: `Inserted "${form.title}" into MySQL.` });
      }
      resetForm();
      await loadAdminData();
    } catch (err) {
      setStatus({ type: 'error', msg: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (movie) => {
    if (!window.confirm(`Delete "${movie.title}"? This will cascade to movie_genres, movie_artists, watchlist, and reviews.`)) {
      return;
    }
    try {
      await api.adminDeleteMovie(movie.movie_id);
      setStatus({ type: 'success', msg: `Deleted "${movie.title}".` });
      if (editingId === movie.movie_id) resetForm();
      await loadAdminData();
    } catch (err) {
      setStatus({ type: 'error', msg: err.message });
    }
  };

  return (
    <div className="container section">
      <div className="section-header">
        <div>
          <span className="eyebrow">
            <Shield size={14} /> Database Administration
          </span>
          <h1 className="display-title section-title">Admin Control Room</h1>
        </div>
      </div>

      {counts && (
        <div className="stat-grid">
          <div className="stat-card">
            <div className="stat-card-value">{counts.total_movies}</div>
            <div className="stat-card-label">Movies</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-value">{counts.featured_count}</div>
            <div className="stat-card-label">Featured</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-value">{counts.total_users}</div>
            <div className="stat-card-label">Users</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-value">{counts.total_reviews}</div>
            <div className="stat-card-label">Reviews</div>
          </div>
        </div>
      )}

      {status.msg && (
        <div className={`alert ${status.type === 'error' ? 'alert-error' : 'alert-success'}`}>
          {status.msg}
        </div>
      )}

      {/* Movie CRUD Form */}
      <section className="panel" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem' }}>
          <h2 className="display-title" style={{ fontSize: '1.8rem' }}>
            {editingId ? `Edit Movie #${editingId}` : 'Add New Movie (INSERT)'}
          </h2>
          {editingId && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={resetForm}>
              Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem' }}>
            <div className="field-group">
              <label className="field-label">Title *</label>
              <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div className="field-group">
              <label className="field-label">Release Year *</label>
              <input className="input" type="number" value={form.release_year} onChange={(e) => setForm({ ...form, release_year: e.target.value })} required />
            </div>
            <div className="field-group">
              <label className="field-label">Language *</label>
              <input className="input" value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })} required />
            </div>
            <div className="field-group">
              <label className="field-label">Country *</label>
              <input className="input" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} required />
            </div>
            <div className="field-group">
              <label className="field-label">Duration (mins)</label>
              <input className="input" type="number" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
            </div>
            <div className="field-group">
              <label className="field-label">Rating (0–10)</label>
              <input className="input" type="number" step="0.1" min="0" max="10" value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })} />
            </div>
            <div className="field-group">
              <label className="field-label">Movie Type</label>
              <input className="input" placeholder="e.g. Sci-Fi Thriller" value={form.movie_type} onChange={(e) => setForm({ ...form, movie_type: e.target.value })} />
            </div>
            <div className="field-group">
              <label className="field-label">Poster URL</label>
              <input className="input" placeholder="https://..." value={form.poster_url} onChange={(e) => setForm({ ...form, poster_url: e.target.value })} />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label">Description</label>
            <textarea className="textarea" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>

          <div className="field-group">
            <label className="field-label">Genres (M:N movie_genres)</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
              {genres.map((g) => {
                const active = form.genre_ids.includes(g.genre_id);
                return (
                  <button
                    key={g.genre_id}
                    type="button"
                    onClick={() => toggleGenre(g.genre_id)}
                    className="genre-pill"
                    style={{
                      cursor: 'pointer',
                      background: active ? 'var(--gold-soft)' : 'rgba(255,255,255,0.04)',
                      borderColor: active ? 'var(--gold)' : 'var(--border-subtle)',
                      color: active ? 'var(--gold-light)' : 'var(--text-secondary)'
                    }}
                  >
                    {g.genre_name}
                  </button>
                );
              })}
            </div>
          </div>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={form.is_featured}
              onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
            />
            Feature this film on Homepage
          </label>

          <div>
            <button type="submit" className="btn btn-gold" disabled={saving}>
              <Plus size={16} /> {saving ? 'Saving...' : editingId ? 'Update Movie' : 'Create Movie'}
            </button>
          </div>
        </form>
      </section>

      {/* Movies Table */}
      <section className="panel" style={{ marginBottom: '2rem' }}>
        <h2 className="display-title" style={{ fontSize: '1.7rem', marginBottom: '1rem' }}>
          Movie Catalog ({movies.length})
        </h2>
        {loading ? (
          <p style={{ color: 'var(--text-muted)' }}>Loading catalog...</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Year</th>
                  <th>Language</th>
                  <th>Rating</th>
                  <th>Featured</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {movies.map((m) => (
                  <tr key={m.movie_id}>
                    <td>{m.movie_id}</td>
                    <td>
                      <Link to={`/movies/${m.movie_id}`} style={{ fontWeight: 600 }}>{m.title}</Link>
                    </td>
                    <td>{m.release_year}</td>
                    <td>{m.language}</td>
                    <td style={{ color: 'var(--gold-light)' }}>★ {m.rating ?? '—'}</td>
                    <td>{m.is_featured ? 'Yes' : 'No'}</td>
                    <td style={{ display: 'flex', gap: '0.45rem' }}>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => startEdit(m)} title="Edit">
                        <Edit3 size={13} />
                      </button>
                      <button type="button" className="btn btn-crimson btn-sm" onClick={() => handleDelete(m)} title="Delete">
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Registered Users Table */}
      <section className="panel">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <Users size={18} color="#d4af37" />
          <h2 className="display-title" style={{ fontSize: '1.7rem' }}>Registered Members ({users.length})</h2>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Watchlist</th>
                <th>Reviews</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.user_id}>
                  <td>{u.user_id}</td>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    <span className="genre-pill" style={{ color: u.role === 'admin' ? 'var(--gold-light)' : undefined }}>
                      {u.role}
                    </span>
                  </td>
                  <td>{u.watchlist_count}</td>
                  <td>{u.review_count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
