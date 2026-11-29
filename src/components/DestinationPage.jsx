import { Link, useParams } from 'react-router-dom';
import { destinations, officialSources } from '../data/destinations.js';
import SolarSystemExplorer from './SolarSystemExplorer.jsx';

export default function DestinationPage() {
  const { slug } = useParams();
  const destination = destinations.find((item) => item.id === slug);

  if (slug === 'solar-system') return <SolarSystemExplorer />;

  if (!destination) {
    return (
      <main className="destination-page">
        <div className="destination-card">
          <span className="eyebrow">404 / UNKNOWN COORDINATES</span>
          <h1>That destination isn't on this star map.</h1>
          <Link className="primary-button" to="/">Return to AstroWorld <span>↗</span></Link>
        </div>
      </main>
    );
  }

  return (
    <main className="destination-page">
      <div className="destination-orb destination-orb-one" />
      <div className="destination-orb destination-orb-two" />
      <div className="destination-content">
        <Link to="/" className="back-link">← Back to constellation</Link>
        <div className="destination-card">
          <div className={`destination-icon accent-${destination.accent}`}>{destination.symbol}</div>
          <span className="eyebrow">{destination.number} / {destination.eyebrow}</span>
          <h1>{destination.name}</h1>
          <p className="destination-intro">{destination.description}</p>
          <div className="coming-soon-line"><span className="live-dot" /> THIS DESTINATION IS BEING CHARTED</div>
          <p className="destination-note">This is the navigation foundation for the next development phase. The full research experience, interactive models and verified scientific data will be added here.</p>
          <div className="source-preview">
            <span className="source-preview-label">OUR RESEARCH STARTS WITH</span>
            <div>
              {officialSources.slice(0, 3).map((source) => <a href={source.url} target="_blank" rel="noreferrer" key={source.name}>{source.name} ↗</a>)}
            </div>
          </div>
          <Link className="primary-button" to="/">Return to the star map <span>↗</span></Link>
        </div>
      </div>
    </main>
  );
}
