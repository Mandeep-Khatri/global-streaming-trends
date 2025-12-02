import { Link } from 'react-router-dom'

export default function Landing() {
  return (
    <section className="landing" aria-labelledby="landing-title">
      <div className="hero">
        <h1 id="landing-title" className="hero-title">
          Stream the World’s Story
        </h1>
        <p className="hero-subtitle">
          Explore global viewing trends with an immersive, Netflix‑style dashboard.
        </p>
        <div className="hero-actions">
          <Link to="/dashboard" className="btn btn-primary" aria-label="Open the dashboard">
            View Dashboard
          </Link>
          <a
            className="btn btn-ghost"
            href="https://developers.themoviedb.org/3"
            target="_blank"
            rel="noreferrer"
          >
            API Docs
          </a>
        </div>
      </div>
      <div className="hero-gradient" aria-hidden="true" />
      <div className="hero-backdrop" aria-hidden="true" />
    </section>
  )
}


