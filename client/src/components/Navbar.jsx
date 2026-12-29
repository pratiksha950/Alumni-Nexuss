import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, GraduationCap, Menu, X } from 'lucide-react';

const readStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem('userData') || 'null')
      || JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    return null;
  }
};

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const user = readStoredUser();
  const role = (localStorage.getItem('role') || user?.role || '').toLowerCase();
  const dashboardPath = role === 'alumni'
    ? '/alumni/dashboard'
    : role === 'admin'
      ? '/admin/dashboard'
      : '/student/dashboard';
  const profilePath = role === 'alumni'
    ? '/alumni/profile'
    : role === 'admin'
      ? '/admin/settings'
      : '/student/profile';

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="an-home-header">
      <Link to="/" className="an-home-brand" onClick={closeMenu}>
        <span className="an-home-brand-icon"><GraduationCap aria-hidden="true" /></span>
        <span className="an-home-brand-copy">
          <strong>Alumni Nexus</strong>
          <small>Connect <i>·</i> Grow <i>·</i> Thrive</small>
        </span>
      </Link>

      <nav className="an-home-nav" aria-label="Main navigation">
        {user ? (
          <>
            <Link to={dashboardPath} className="an-home-nav-link">Dashboard</Link>
            <Link to="/community/posts" className="an-home-nav-link">Community</Link>
            <Link to={profilePath} className="an-home-nav-link">Profile</Link>
          </>
        ) : (
          <>
            <Link to="/login" className="an-home-login">Login</Link>
            <Link to="/signup" className="an-home-signup">Sign up <ArrowRight size={16} aria-hidden="true" /></Link>
          </>
        )}
      </nav>

      <button
        type="button"
        className="an-home-menu-button"
        aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((open) => !open)}
      >
        {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
      </button>

      {menuOpen && (
        <nav className="an-home-mobile-nav" aria-label="Mobile navigation">
          {user ? (
            <>
              <Link to={dashboardPath} onClick={closeMenu}>Dashboard</Link>
              <Link to="/community/posts" onClick={closeMenu}>Community</Link>
              <Link to={profilePath} onClick={closeMenu}>Profile</Link>
            </>
          ) : (
            <>
              <Link to="/login" onClick={closeMenu}>Login</Link>
              <Link to="/signup" onClick={closeMenu}>Sign up <ArrowRight size={15} aria-hidden="true" /></Link>
            </>
          )}
        </nav>
      )}
    </header>
  );
};

export default Navbar;
