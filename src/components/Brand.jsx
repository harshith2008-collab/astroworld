import { Link } from 'react-router-dom';

export default function Brand() {
  return (
    <Link className="brand" to="/" aria-label="AstroWorld home">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 42 42" fill="none">
          <circle cx="21" cy="21" r="5.2" fill="currentColor" />
          <ellipse cx="21" cy="21" rx="18" ry="8.2" transform="rotate(-32 21 21)" stroke="currentColor" strokeWidth="1.25" />
          <ellipse cx="21" cy="21" rx="18" ry="8.2" transform="rotate(54 21 21)" stroke="currentColor" strokeOpacity=".48" strokeWidth="1.1" />
          <circle cx="34.5" cy="10.5" r="2.3" fill="#A9C5FF" />
        </svg>
      </span>
      <span className="brand-copy">
        <span className="brand-name">ASTRO<span>WORLD</span></span>
        <span className="brand-subtitle">A FIELD GUIDE TO THE COSMOS</span>
      </span>
    </Link>
  );
}
