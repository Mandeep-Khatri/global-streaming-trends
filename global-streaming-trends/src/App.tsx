import { Routes, Route, NavLink } from 'react-router-dom'
import Landing from './pages/Landing'
import Dashboard from './pages/Dashboard'
import { FiltersProvider } from './store/filters'

export default function App() {
  return (
    <FiltersProvider>
      <div className="app-root">
        <header className="app-header" role="banner" aria-label="Global Streaming Trends">
          <nav className="nav">
            <NavLink to="/" className="brand" aria-label="Go to home">
              <span className="brand-mark" aria-hidden="true">▮▮</span>
              <span className="brand-text">Global Streaming Trends</span>
            </NavLink>
            <div className="nav-links">
              <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Dashboard</NavLink>
              <a className="nav-cta" href="https://www.themoviedb.org/" target="_blank" rel="noreferrer">TMDB</a>
            </div>
          </nav>
        </header>
        <main className="app-main" role="main">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Routes>
        </main>
        <footer className="app-footer" role="contentinfo">
          <p>© {new Date().getFullYear()} Global Streaming Trends</p>
        </footer>
      </div>
    </FiltersProvider>
  )
}


