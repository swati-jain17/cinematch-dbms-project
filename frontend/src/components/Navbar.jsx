import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { BarChart3, Bookmark, Clapperboard, Compass, LogOut, Menu, Search, Shield, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout, watchlistIds } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/discover?search=${encodeURIComponent(q)}` : '/discover');
    setMobileOpen(false);
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand-logo" onClick={() => setMobileOpen(false)}>
          <span className="brand-mark">
            <Clapperboard size={20} />
          </span>
          <span className="brand-text">
            Cine<span>Match</span>
          </span>
        </Link>

        <nav className="nav-links" aria-label="Primary">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Showcase
          </NavLink>
          <NavLink to="/discover" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Compass size={15} /> Discover
          </NavLink>
          <NavLink to="/analytics" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <BarChart3 size={15} /> Analytics
          </NavLink>
          {user && (
            <NavLink to="/watchlist" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Bookmark size={15} /> Watchlist ({watchlistIds.size})
            </NavLink>
          )}
          {user?.role === 'admin' && (
            <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Shield size={15} /> Admin
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          <form className="nav-search" onSubmit={handleSearch}>
            <Search size={15} className="nav-search-icon" />
            <input
              type="search"
              placeholder="Search films or artists..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search films or artists"
            />
          </form>

          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontSize: '0.84rem',
                  color: 'var(--gold-light)',
                  padding: '0.35rem 0.75rem',
                  borderRadius: '999px',
                  background: 'var(--gold-soft)'
                }}
              >
                <User size={14} /> {user.name.split(' ')[0]}
              </span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                title="Sign out"
              >
                <LogOut size={14} />
              </button>
            </div>
          ) : (
            <Link to="/auth" className="btn btn-gold btn-sm">
              Sign In
            </Link>
          )}

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          className="container"
          style={{
            paddingBottom: '1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
            borderTop: '1px solid var(--border-subtle)',
            paddingTop: '0.85rem'
          }}
        >
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem' }}>
            <input
              className="input"
              type="search"
              placeholder="Search films or artists..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit" className="btn btn-gold btn-sm">Go</button>
          </form>
          <Link to="/" className="nav-link" onClick={() => setMobileOpen(false)}>Showcase</Link>
          <Link to="/discover" className="nav-link" onClick={() => setMobileOpen(false)}>Discover</Link>
          <Link to="/analytics" className="nav-link" onClick={() => setMobileOpen(false)}>Analytics</Link>
          {user && (
            <Link to="/watchlist" className="nav-link" onClick={() => setMobileOpen(false)}>
              Watchlist ({watchlistIds.size})
            </Link>
          )}
          {user?.role === 'admin' && (
            <Link to="/admin" className="nav-link" onClick={() => setMobileOpen(false)}>Admin</Link>
          )}
        </div>
      )}
    </header>
  );
}
