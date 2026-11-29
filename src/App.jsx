import { Route, Routes } from 'react-router-dom';
import SiteHeader from './components/SiteHeader.jsx';
import Starfield from './components/Starfield.jsx';
import ConstellationMap from './components/ConstellationMap.jsx';
import Planetarium3D from './components/Planetarium3D.jsx';
import DestinationPage from './components/DestinationPage.jsx';
import { officialSources } from './data/destinations.js';

function HomePage() {
  return (
    <main className="home-page">
      <section className="hero-section">
        <div className="hero-copy">
          <div className="eyebrow hero-eyebrow"><span className="live-dot" /> YOUR JOURNEY STARTS HERE</div>
          <h1>Somewhere,<br />something is<br /><span>waiting to be</span><br /><em>discovered.</em></h1>
          <p className="hero-description">From the worlds orbiting our Sun to the farthest reaches of the observable universe, explore the science, stories and missions that help us understand the cosmos.</p>
          <div className="hero-actions">
            <a className="primary-button" href="#constellation">Begin exploring <span>↘</span></a>
            <a className="text-button" href="#about-astroworld">What is AstroWorld? <span>↗</span></a>
          </div>
          <div className="hero-meta">
            <div><strong>08</strong><span>PLANETS</span></div>
            <i />
            <div><strong>∞</strong><span>TO DISCOVER</span></div>
            <i />
            <div><strong>01</strong><span>UNIVERSE</span></div>
          </div>
        </div>
        <div className="hero-visual hero-visual-3d">
          <Planetarium3D />
        </div>
        <div className="hero-side-note">A SMALL WINDOW INTO A VERY LARGE UNIVERSE <span>— EST. 2026</span></div>
        <div className="scroll-cue"><span /> SCROLL TO EXPLORE</div>
      </section>

      <section className="intro-section" id="about-astroworld">
        <div className="section-index">01 <span>— THE BIG PICTURE</span></div>
        <div className="intro-content">
          <div>
            <span className="eyebrow">NOT JUST A PLACE TO READ</span>
            <h2>Curiosity is a<br /><span>way of exploring.</span></h2>
          </div>
          <p>AstroWorld is an interactive field guide to astronomy and space exploration. Follow a constellation, open a world, compare the science and discover how missions are changing what we know.</p>
        </div>
        <div className="principle-grid">
          <article><span className="principle-number">01 / EXPLORE</span><div className="principle-icon">◉</div><h3>Move through space</h3><p>Discover celestial objects through visual maps and interactive environments.</p></article>
          <article><span className="principle-number">02 / UNDERSTAND</span><div className="principle-icon">⌁</div><h3>Make sense of science</h3><p>Turn complex astronomy into clear explanations, comparisons and experiments.</p></article>
          <article><span className="principle-number">03 / VERIFY</span><div className="principle-icon">✳</div><h3>Follow the evidence</h3><p>Connect every research topic to trusted scientific sources and mission records.</p></article>
        </div>
      </section>

      <section className="constellation-feature" id="constellation">
        <div className="section-index">02 <span>— CHOOSE YOUR DESTINATION</span></div>
        <div className="constellation-feature-heading">
          <div><span className="eyebrow">A MAP OF POSSIBILITIES</span><h2>Where will curiosity<br /><span>take you?</span></h2></div>
          <p>Select a glowing point in the constellation to open a new corner of AstroWorld.</p>
        </div>
        <ConstellationMap />
      </section>

      <section className="source-strip">
        <div><span className="eyebrow">BUILT ON REAL DISCOVERIES</span><h2>Science first.<br /><span>Wonder always.</span></h2></div>
        <p>Our research foundation draws on space agencies and scientific archives. Image credits, source links and the distinction between photographs, artist concepts and simulations will be visible throughout the site.</p>
        <div className="source-links">
          {officialSources.map((source) => <a href={source.url} target="_blank" rel="noreferrer" key={source.name}>{source.name}<span>↗</span></a>)}
        </div>
      </section>
      <footer className="site-footer">
        <a href="#top" className="footer-brand">ASTROWORLD<span>© 2026</span></a>
        <span>AN EDUCATIONAL JOURNEY THROUGH THE COSMOS</span>
        <a href="https://images.nasa.gov/" target="_blank" rel="noreferrer">IMAGE RESEARCH / NASA ↗</a>
      </footer>
    </main>
  );
}

export default function App() {
  return (
    <div className="app-shell" id="top">
      <Starfield />
      <div className="ambient ambient-left" />
      <div className="ambient ambient-right" />
      <SiteHeader />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/:slug" element={<DestinationPage />} />
      </Routes>
    </div>
  );
}
