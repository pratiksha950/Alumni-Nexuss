import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  GraduationCap,
  Handshake,
  Rocket,
  ShieldCheck,
  Star,
  Trophy,
  UserRound,
  UsersRound,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import campusCommunity from '../assets/campus-community.svg';

const benefits = [
  {
    title: 'Discover Opportunities',
    text: 'Explore internships, jobs and opportunities.',
    icon: Rocket,
  },
  {
    title: 'Connect with Alumni',
    text: 'Get guidance from experienced alumni in your field.',
    icon: UsersRound,
  },
  {
    title: 'Grow Your Network',
    text: 'Build meaningful professional connections.',
    icon: Handshake,
  },
  {
    title: 'Achieve More',
    text: 'Take the next step towards your dream career.',
    icon: Trophy,
  },
];

const roleCards = [
  {
    role: 'Student',
    blurb: 'Find referrals, apply to opportunities, and build a stronger profile with alumni support.',
    icon: UserRound,
  },
  {
    role: 'Alumni',
    blurb: 'Share opportunities, mentor students, and contribute to your college community.',
    icon: GraduationCap,
  },
  {
    role: 'Admin',
    blurb: 'Verify members, manage opportunities, and support a thriving college network.',
    icon: ShieldCheck,
  },
];

const LandingPage = () => {
  const role = (localStorage.getItem('role') || 'student').toLowerCase();
  const profilePath = role === 'alumni'
    ? '/alumni/profile'
    : role === 'admin'
      ? '/admin/settings'
      : '/student/profile';

  return (
    <div className="an-home">
      <div className="an-home-frame">
        <Navbar />

        <main>
          <section className="an-home-hero">
            <img className="an-home-scene" src={campusCommunity} alt="" aria-hidden="true" />
            <div className="an-home-doodle" aria-hidden="true">Stronger Together<span /></div>

            <div className="an-home-copy">
              <span className="an-home-kicker"><Star size={14} fill="currentColor" aria-hidden="true" /> College Network</span>
              <h1>
                Build your next <em>career</em> move with your college community.
              </h1>
              <p>
                Alumni Nexus helps students discover verified alumni, request referrals,
                track opportunities, and get mentorship without leaving the college network.
              </p>

              <div className="an-home-cta">
                <Link to="/signup" className="an-home-primary">
                  Join as Student <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <Link to="/alumni/dashboard" className="an-home-secondary">
                  <UsersRound size={17} aria-hidden="true" />
                  View Alumni Dashboard
                </Link>
              </div>

              <div className="an-home-trust">
                <span><BadgeCheck size={17} aria-hidden="true" /> Verified alumni</span>
                <span><Briefcase size={16} aria-hidden="true" /> Career opportunities</span>
                <span><Handshake size={17} aria-hidden="true" /> Peer mentorship</span>
              </div>
            </div>

            <aside className="an-home-progress" aria-label="Profile and network preview">
              <div className="an-home-progress-head">
                <span className="an-home-progress-title"><ChartMark /> Your Progress</span>
                <Link to={profilePath}>Complete Your Profile <ArrowRight size={16} aria-hidden="true" /></Link>
              </div>

              <div className="an-home-progress-body">
                <div className="an-home-profile-ring" aria-hidden="true">
                  <div><UserRound size={35} strokeWidth={1.7} /></div>
                </div>
                <div className="an-home-preview-list">
                  <div><span className="an-home-mini-icon an-icon-job"><Briefcase size={18} /></span><p><strong>Find your next role</strong><small>Explore alumni opportunities</small></p></div>
                  <div><span className="an-home-mini-icon an-icon-mentor"><UsersRound size={18} /></span><p><strong>Meet a mentor</strong><small>Get advice from your network</small></p></div>
                  <div><span className="an-home-mini-icon an-icon-community"><Handshake size={18} /></span><p><strong>Grow together</strong><small>Build lasting connections</small></p></div>
                </div>
              </div>
            </aside>
          </section>

          <section className="an-home-benefits" aria-labelledby="home-benefits-title">
            <div className="an-home-benefits-heading">
              <h2 id="home-benefits-title">Why Choose<br />Alumni Nexus?</h2>
              <span />
            </div>
            {benefits.map(({ title, text, icon: Icon }) => (
              <article className="an-home-benefit" key={title}>
                <span className="an-home-benefit-icon"><Icon size={23} strokeWidth={2} aria-hidden="true" /></span>
                <div><h3>{title}</h3><p>{text}</p></div>
              </article>
            ))}
          </section>

          <section className="an-home-roles">
            <div className="an-home-section-intro">
              <p>One community, many ways to grow</p>
              <h2>Built for every member of your college network.</h2>
            </div>
            <div className="an-home-role-grid">
              {roleCards.map(({ role: roleName, blurb, icon: Icon }) => (
                <article className="an-home-role-card" key={roleName}>
                  <span><Icon size={20} aria-hidden="true" /></span>
                  <div><h3>{roleName}</h3><p>{blurb}</p></div>
                </article>
              ))}
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </div>
  );
};

const ChartMark = () => (
  <span className="an-home-chart-mark" aria-hidden="true">
    <span /><span /><span />
  </span>
);

export default LandingPage;
