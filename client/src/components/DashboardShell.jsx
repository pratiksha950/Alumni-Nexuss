import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Briefcase,
  CalendarDays,
  ChartColumn,
  ClipboardList,
  House,
  LogOut,
  Menu,
  MessageCircle,
  Search,
  Settings,
  UserRound,
  UsersRound,
} from 'lucide-react';

const roleLabels = {
  student: {
    title: 'Student workspace',
    links: [
      { label: 'Dashboard', path: '/student/dashboard', icon: House },
      { label: 'My profile', path: '/student/profile', icon: UserRound },
      { label: 'Opportunities', path: '/student/opportunities', icon: Briefcase },
      { label: 'Alumni directory', path: '/student/alumni', icon: UsersRound },
      { label: 'Referrals', path: '/student/referrals', icon: ClipboardList },
      { label: 'Mentorship', path: '/student/mentorship', icon: MessageCircle },
      { label: 'Explore sessions', path: '/student/sessions', icon: CalendarDays },
      { label: 'My bookings', path: '/student/bookings', icon: CalendarDays },
      { label: 'Update post', path: '/community', icon: UsersRound },
      { label: 'Community posts', path: '/community/posts', icon: MessageCircle },
    ],
  },
  alumni: {
    title: 'Alumni workspace',
    links: [
      { label: 'Dashboard', path: '/alumni/dashboard', icon: House },
      { label: 'My profile', path: '/alumni/profile', icon: UserRound },
      { label: 'Opportunities', path: '/alumni/opportunities', icon: Briefcase },
      { label: 'Student referrals', path: '/alumni/referrals', icon: ClipboardList },
      { label: 'Mentorship requests', path: '/alumni/mentorship', icon: MessageCircle },
      { label: 'My sessions', path: '/alumni/sessions', icon: CalendarDays },
      { label: 'Booking requests', path: '/alumni/bookings', icon: CalendarDays },
      { label: 'Insights', path: '/alumni/insights', icon: ChartColumn },
      { label: 'Update post', path: '/community', icon: UsersRound },
      { label: 'Community posts', path: '/community/posts', icon: MessageCircle },
    ],
  },
  admin: {
    title: 'Administration',
    links: [
      { label: 'Dashboard', path: '/admin/dashboard', icon: House },
      { label: 'Verification queue', path: '/admin/verification-requests', icon: ClipboardList },
      { label: 'Users', path: '/admin/users', icon: UsersRound },
      { label: 'Opportunities', path: '/admin/opportunities', icon: Briefcase },
      { label: 'Invitation codes', path: '/admin/invitation-codes', icon: UsersRound },
      { label: 'Reports', path: '/admin/reports', icon: ChartColumn },
      { label: 'Settings', path: '/admin/settings', icon: Settings },
      { label: 'Update post', path: '/community', icon: MessageCircle },
      { label: 'Community posts', path: '/community/posts', icon: UsersRound },
    ],
  },
};

const getLocalUser = () => {
  try {
    return JSON.parse(localStorage.getItem('userData') || '{}');
  } catch {
    return {};
  }
};

const getInitials = (name = '') =>
  name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] || '').join('').toUpperCase() || '?';

const DashboardShell = ({ role = 'student', children, pageTitle }) => {
  const config = roleLabels[role] ?? roleLabels.student;
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const user = getLocalUser();
  const name = localStorage.getItem('name') || user.name || user.fullName || 'Alumni Nexus member';
  const photo = user.profilePhoto || user.photo || '';
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const matchingLinks = config.links.filter((item) =>
    item.label.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const profilePath = role === 'student' ? '/student/profile' : role === 'alumni' ? '/alumni/profile' : '/admin/settings';
  const dashboardPath = role === 'student' ? '/student/dashboard' : role === 'alumni' ? '/alumni/dashboard' : '/admin/dashboard';

  const handleSearch = (event) => {
    event.preventDefault();
    if (!search.trim()) return;
    const [match] = matchingLinks;
    if (match) {
      navigate(match.path);
      setSearch('');
    }
  };

  const handleLogout = () => {
    ['user', 'userData', 'token', 'role', 'userId', 'name', 'collegeId', 'userJwtToken'].forEach((key) =>
      localStorage.removeItem(key),
    );
    navigate('/', { replace: true });
  };

  const closeMenus = () => {
    setSidebarOpen(false);
    setProfileOpen(false);
    setNotificationsOpen(false);
  };

  return (
    <div className="an-shell">
      {sidebarOpen && <button className="an-backdrop" type="button" aria-label="Close navigation" onClick={closeMenus} />}

      <aside className={`an-sidebar${sidebarOpen ? ' an-sidebar-open' : ''}`}>
        <Link to={dashboardPath} className="an-brand" onClick={closeMenus}>
          <span className="an-brand-mark">A</span>
          <span className="an-brand-copy">
            <span className="an-brand-eyebrow">College network</span>
            <span className="an-brand-name">Alumni Nexus</span>
          </span>
        </Link>

        <p className="an-nav-caption">{config.title}</p>
        <nav className="an-nav" aria-label={`${role} navigation`}>
          {config.links.map(({ label, path, icon: Icon }) => {
            const active = pathname === path || (path !== '/community' && pathname.startsWith(`${path}/`));
            return (
              <Link
                key={path}
                to={path}
                onClick={closeMenus}
                className={`an-nav-link${active ? ' is-active' : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                <Icon className="an-nav-icon" aria-hidden="true" />
                <span>{label}</span>
                {active && <span className="an-nav-indicator" />}
              </Link>
            );
          })}
        </nav>

        <div className="an-sidebar-footer">
          <div className="an-sidebar-user">
            {photo ? <img src={photo} alt="" className="an-avatar" /> : <span className="an-avatar an-avatar-initials">{getInitials(name)}</span>}
            <span className="an-user-meta"><strong>{name}</strong><small>{role}</small></span>
          </div>
          <button type="button" className="an-logout" onClick={handleLogout}>
            <LogOut className="an-nav-icon" />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      <div className="an-main">
        <header className="an-topbar">
          <div className="an-topbar-heading">
            <button type="button" className="an-menu-toggle" aria-label="Open navigation" onClick={() => setSidebarOpen(true)}>
              <Menu />
            </button>
            <div className="an-breadcrumb">
              <span>{config.title}</span>
              <strong>{pageTitle}</strong>
            </div>
          </div>
          <div className="an-topbar-actions">
            <form className="an-search" onSubmit={handleSearch} role="search">
              <Search aria-hidden="true" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search your workspace"
                aria-label="Search navigation"
                list="an-search-links"
              />
              <datalist id="an-search-links">
                {matchingLinks.map((item) => <option key={item.path} value={item.label} />)}
              </datalist>
              {search && matchingLinks.length > 0 && (
                <button type="submit" className="an-search-submit" aria-label={`Go to ${matchingLinks[0].label}`}>↵</button>
              )}
            </form>

            <div className="an-menu-anchor">
              <button
                type="button"
                className={`an-icon-button${notificationsOpen ? ' is-open' : ''}`}
                aria-label="Open quick links"
                aria-expanded={notificationsOpen}
                onClick={() => { setNotificationsOpen((open) => !open); setProfileOpen(false); }}
              >
                <Bell />
              </button>
              {notificationsOpen && (
                <div className="an-popover">
                  <strong>Quick links</strong>
                  {config.links.filter((item) => /booking|request|verification|referral/i.test(item.label)).slice(0, 4).map((item) => (
                    <Link key={item.path} to={item.path} onClick={closeMenus}>{item.label}<span>›</span></Link>
                  ))}
                  {!config.links.some((item) => /booking|request|verification|referral/i.test(item.label)) && (
                    <p>You’re all caught up. New activity will appear here.</p>
                  )}
                </div>
              )}
            </div>

            <div className="an-menu-anchor">
              <button
                type="button"
                className="an-profile-button"
                aria-expanded={profileOpen}
                onClick={() => { setProfileOpen((open) => !open); setNotificationsOpen(false); }}
              >
                {photo ? <img src={photo} alt="" className="an-avatar" /> : <span className="an-avatar an-avatar-initials">{getInitials(name)}</span>}
                <span className="an-profile-label"><strong>{name}</strong><small>{role}</small></span>
              </button>
              {profileOpen && (
                <div className="an-popover an-profile-popover">
                  <Link to={profilePath} onClick={closeMenus}>View profile<span>›</span></Link>
                  {role === 'admin' && <Link to="/admin/settings" onClick={closeMenus}>Settings<span>›</span></Link>}
                  <button type="button" onClick={handleLogout}>Log out<span>↗</span></button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="an-page">
          <div className="an-page-title">
            <p>{config.title}</p>
            <h1>{pageTitle}</h1>
          </div>
          <div className="an-page-content">{children}</div>
        </main>
      </div>
    </div>
  );
};

export default DashboardShell;
