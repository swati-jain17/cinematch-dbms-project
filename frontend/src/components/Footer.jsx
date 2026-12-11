import { Link } from 'react-router-dom';
import { Clapperboard } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div
        className="container"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <Clapperboard size={18} color="#d4af37" />
          <span>
            <strong style={{ color: 'var(--text-primary)' }}>CineMatch</strong> — Relational Cinema Discovery Platform (MySQL + Express + React)
          </span>
        </div>
        <div style={{ display: 'flex', gap: '1.25rem' }}>
          <Link to="/discover">Browse Catalog</Link>
          <Link to="/analytics">SQL Analytics</Link>
          <Link to="/auth">Account</Link>
        </div>
      </div>
    </footer>
  );
}
