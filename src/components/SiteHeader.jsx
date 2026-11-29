import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import Brand from './Brand.jsx';
import { destinations } from '../data/destinations.js';

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  return (
    <header className="site-header">
      <Brand />
      <button className="mobile-menu-toggle" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen} aria-label="Toggle navigation">
        <span /><span />
      </button>
      <nav className={`main-nav ${menuOpen ? 'nav-open' : ''}`} aria-label="Main navigation">
        <NavLink to="/" end onClick={() => setMenuOpen(false)}>Home</NavLink>
        <div className="nav-dropdown">
          <button className="nav-dropdown-trigger" onClick={() => setExploreOpen((open) => !open)} aria-expanded={exploreOpen}>Explore <span>⌄</span></button>
          <div className={`nav-dropdown-menu ${exploreOpen ? 'dropdown-open' : ''}`}>
            {destinations.slice(0, 2).map((item) => <Link key={item.id} to={item.path} onClick={() => { setMenuOpen(false); setExploreOpen(false); }}>{item.name}</Link>)}
          </div>
        </div>
        {destinations.slice(2).map((item) => (
          <NavLink key={item.id} to={item.path} onClick={() => setMenuOpen(false)}>{item.name}</NavLink>
        ))}
      </nav>
      <a className="header-source-link" href="https://science.nasa.gov/" target="_blank" rel="noreferrer">
        <span className="source-dot" /> Research-led <span className="external-arrow">↗</span>
      </a>
    </header>
  );
}
