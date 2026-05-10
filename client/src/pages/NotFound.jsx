import { Link } from 'react-router-dom';

const NotFound = () => (
  <div style={{
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'var(--bg-primary)',
    textAlign: 'center',
    padding: 24,
  }}>
    <div style={{ fontSize: 80, fontWeight: 800, color: 'var(--border-hover)', letterSpacing: '-0.05em', lineHeight: 1 }}>404</div>
    <h1 style={{ fontSize: 24, fontWeight: 600, marginTop: 16, marginBottom: 8 }}>Page not found</h1>
    <p style={{ color: 'var(--text-secondary)', fontSize: 15, marginBottom: 32 }}>This page doesn't exist or has been moved.</p>
    <Link to="/dashboard" style={{
      padding: '10px 24px',
      background: 'var(--accent)',
      color: '#fff',
      borderRadius: 'var(--radius-md)',
      fontSize: 14,
      fontWeight: 600,
    }}>Go to Dashboard</Link>
  </div>
);

export default NotFound;
