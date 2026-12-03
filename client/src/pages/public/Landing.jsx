import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeftRight,
  Sparkles,
  BookOpen,
  Target,
  Users,
  Calendar,
  MessageSquare,
  Star,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { Button } from '../../components/common';
import './Landing.css';

export const Landing = () => {
  return (
    <div className="landing">
      {/* Hero Section */}
      <section className="landing__hero">
        <div className="landing__hero-container">
          <div className="landing__hero-badge">
            <Sparkles style={{ width: '0.875rem', height: '0.875rem' }} />
            Peer-to-Peer Skill Exchange
          </div>

          <h1 className="landing__hero-title">
            Teach What You Know. <br />
            <span className="landing__hero-title-highlight">Learn What You Want.</span>
          </h1>

          <p className="landing__hero-desc">
            SkillSwap connects people who want to share knowledge directly.
            No money, no subscriptions — just pure reciprocal learning between curious minds.
          </p>

          <div className="landing__hero-buttons">
            <Link to="/register" style={{ textDecoration: 'none' }}>
              <Button variant="primary" size="lg" style={{ padding: '0.75rem 1.75rem', fontSize: '1rem', gap: '0.5rem' }}>
                <span>Join SkillSwap Free</span>
                <ArrowRight style={{ width: '1.25rem', height: '1.25rem' }} />
              </Button>
            </Link>

            <Link to="/login" style={{ textDecoration: 'none' }}>
              <Button variant="secondary" size="lg" style={{ padding: '0.75rem 1.75rem', fontSize: '1rem' }}>
                Sign In to Account
              </Button>
            </Link>
          </div>

          {/* Social Proof Stats */}
          <div className="landing__stats">
            <div>
              <div className="landing__stat-num">100% Free</div>
              <div className="landing__stat-label">Peer-to-peer swaps</div>
            </div>
            <div>
              <div className="landing__stat-num landing__stat-num--primary">Smart Match</div>
              <div className="landing__stat-label">Compatibility engine</div>
            </div>
            <div>
              <div className="landing__stat-num">1-on-1</div>
              <div className="landing__stat-label">Dedicated sessions</div>
            </div>
            <div>
              <div className="landing__stat-num landing__stat-num--success">Verified</div>
              <div className="landing__stat-label">Reviews & feedback</div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works (3 Steps) */}
      <section className="landing__process">
        <div className="landing__process-container">
          <div className="landing__section-header">
            <span className="landing__section-tag">
              Simple 3-Step Process
            </span>
            <h2 className="landing__section-title">
              How SkillSwap Works
            </h2>
            <p className="landing__section-desc">
              Start trading expertise with people around the world in minutes.
            </p>
          </div>

          <div className="landing__process-grid">
            {/* Step 1 */}
            <div className="landing__process-card">
              <div className="landing__step-num landing__step-num--1">
                1
              </div>
              <h3 className="landing__process-card-title">List Your Skills</h3>
              <p className="landing__process-card-desc">
                Add skills you can teach (programming, languages, design, music) and skills you want to learn.
              </p>
            </div>

            {/* Step 2 */}
            <div className="landing__process-card">
              <div className="landing__step-num landing__step-num--2">
                2
              </div>
              <h3 className="landing__process-card-title">Find Mutual Matches</h3>
              <p className="landing__process-card-desc">
                Our algorithm scores your compatibility with peers whose learning goals complement yours.
              </p>
            </div>

            {/* Step 3 */}
            <div className="landing__process-card">
              <div className="landing__step-num landing__step-num--3">
                3
              </div>
              <h3 className="landing__process-card-title">Connect & Exchange</h3>
              <p className="landing__process-card-desc">
                Send an exchange request, chat in real-time, book 1-on-1 sessions, and leave feedback.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section className="landing__features">
        <div className="landing__features-container">
          <div className="landing__section-header">
            <span className="landing__section-tag">
              Platform Features
            </span>
            <h2 className="landing__section-title">
              Everything You Need to Swap Skills
            </h2>
          </div>

          <div className="landing__features-grid">
            <div className="landing__feature-card">
              <div className="landing__feature-icon landing__feature-icon--primary">
                <Sparkles style={{ width: '1.25rem', height: '1.25rem' }} />
              </div>
              <h4 className="landing__feature-title">Compatibility Engine</h4>
              <p className="landing__feature-desc">
                Matches are calculated based on complementary skills, experience levels, and availability overlap.
              </p>
            </div>

            <div className="landing__feature-card">
              <div className="landing__feature-icon landing__feature-icon--success">
                <MessageSquare style={{ width: '1.25rem', height: '1.25rem' }} />
              </div>
              <h4 className="landing__feature-title">Real-Time Messaging</h4>
              <p className="landing__feature-desc">
                Chat instantly with accepted partners to introduce yourselves and plan your lesson curriculum.
              </p>
            </div>

            <div className="landing__feature-card">
              <div className="landing__feature-icon landing__feature-icon--purple">
                <Calendar style={{ width: '1.25rem', height: '1.25rem' }} />
              </div>
              <h4 className="landing__feature-title">Session Scheduling</h4>
              <p className="landing__feature-desc">
                Book structured learning slots with dates, durations, and notes to stay committed and organized.
              </p>
            </div>

            <div className="landing__feature-card">
              <div className="landing__feature-icon landing__feature-icon--warning">
                <Star style={{ width: '1.25rem', height: '1.25rem' }} />
              </div>
              <h4 className="landing__feature-title">Ratings & Reviews</h4>
              <p className="landing__feature-desc">
                Earn badges and star ratings after completed sessions to showcase your teaching reliability.
              </p>
            </div>

            <div className="landing__feature-card">
              <div className="landing__feature-icon landing__feature-icon--rose">
                <Users style={{ width: '1.25rem', height: '1.25rem' }} />
              </div>
              <h4 className="landing__feature-title">Diverse Community</h4>
              <p className="landing__feature-desc">
                Connect with developers, polyglots, artists, fitness enthusiasts, and professionals worldwide.
              </p>
            </div>

            <div className="landing__feature-card">
              <div className="landing__feature-icon landing__feature-icon--cyan">
                <ShieldCheck style={{ width: '1.25rem', height: '1.25rem' }} />
              </div>
              <h4 className="landing__feature-title">Zero Financial Cost</h4>
              <p className="landing__feature-desc">
                Knowledge is the only currency. Every trade is balanced by equal teaching and learning.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Callout */}
      <section className="landing__cta">
        <div className="landing__cta-container">
          <h2 className="landing__cta-title">
            Ready to exchange your first skill?
          </h2>
          <p className="landing__cta-desc">
            Create an account in 30 seconds, list what you know, and discover who wants to learn from you.
          </p>
          <Link to="/register" style={{ textDecoration: 'none' }}>
            <Button variant="secondary" size="lg" style={{ backgroundColor: '#ffffff', color: 'var(--color-primary)', border: 'none', fontWeight: 700, padding: '0.75rem 2rem' }}>
              Get Started Now
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing__footer">
        <div className="landing__footer-container">
          <div className="landing__footer-brand">
            <div className="landing__footer-brand-icon">
              <ArrowLeftRight size={14} />
            </div>
            <span>SkillSwap</span>
          </div>

          <p className="landing__footer-copy">
            &copy; {new Date().getFullYear()} SkillSwap — Peer-to-Peer Skill Exchange Platform. All rights reserved.
          </p>

          <div className="landing__footer-links">
            <Link to="/login" className="landing__footer-link">Sign In</Link>
            <Link to="/register" className="landing__footer-link">Register</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
