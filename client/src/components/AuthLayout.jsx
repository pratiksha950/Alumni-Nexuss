import { ArrowLeft, GraduationCap } from "lucide-react";
import { Link } from "react-router-dom";
import campusCommunity from "../assets/campus-community.svg";

const AuthLayout = ({ children }) => (
  <div className="an-auth-page">
    <header className="an-auth-header">
      <Link to="/" className="an-auth-brand">
        <span className="an-auth-brand-mark"><GraduationCap aria-hidden="true" /></span>
        <span>
          <strong>Alumni Nexus</strong>
          <small>Connect · Grow · Thrive</small>
        </span>
      </Link>
      <Link className="an-auth-home-link" to="/"><ArrowLeft size={15} aria-hidden="true" /> Back to home</Link>
    </header>

    <main className="an-auth-layout">
      <aside className="an-auth-story">
        <span className="an-auth-story-kicker">Your college network, closer</span>
        <h2>Good things happen when your community connects.</h2>
        <p>Find guidance, share opportunities, and grow alongside the people who know your college best.</p>
        <div className="an-auth-art">
          <img src={campusCommunity} alt="" aria-hidden="true" />
          <div className="an-auth-art-note">
            <span className="an-auth-art-dot" />
            <span><strong>One community</strong><small>Countless ways to grow</small></span>
          </div>
        </div>
      </aside>
      <section className="an-auth-panel">{children}</section>
    </main>
  </div>
);

export default AuthLayout;
