import { useState } from 'react';
import { Link } from 'react-router-dom';
import { destinations } from '../data/destinations.js';

const nodes = [
  { id: 'solar-system', x: 18, y: 42, labelX: 7, labelY: 51 },
  { id: 'deep-space', x: 44, y: 16, labelX: 35, labelY: 8 },
  { id: 'missions', x: 77, y: 34, labelX: 80, labelY: 25 },
  { id: 'observatory', x: 66, y: 77, labelX: 69, labelY: 88 },
  { id: 'gallery', x: 27, y: 80, labelX: 12, labelY: 91 },
];

const links = [
  ['solar-system', 'deep-space'],
  ['deep-space', 'missions'],
  ['missions', 'observatory'],
  ['observatory', 'gallery'],
  ['gallery', 'solar-system'],
  ['solar-system', 'missions'],
  ['deep-space', 'observatory'],
];

export default function ConstellationMap() {
  const [active, setActive] = useState('solar-system');
  const [hovered, setHovered] = useState(null);
  const current = destinations.find((item) => item.id === (hovered || active));
  const byId = Object.fromEntries(nodes.map((node) => [node.id, node]));

  return (
    <div className="constellation-shell">
      <div className="map-topline">
        <span className="eyebrow"><span className="live-dot" /> NAVIGATE THE COSMOS</span>
        <span className="map-coordinate">SKY MAP / 001</span>
      </div>
      <div className="constellation-map" aria-label="Interactive constellation navigation">
        <div className="map-glow map-glow-one" />
        <div className="map-glow map-glow-two" />
        <div className="map-orbit map-orbit-one" />
        <div className="map-orbit map-orbit-two" />
        <svg className="constellation-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#86A9FF" stopOpacity=".62" />
              <stop offset="1" stopColor="#A78CFF" stopOpacity=".23" />
            </linearGradient>
          </defs>
          {links.map(([from, to]) => {
            const a = byId[from];
            const b = byId[to];
            return <line key={`${from}-${to}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="url(#lineGradient)" strokeWidth=".22" strokeDasharray="1.1 1.15" />;
          })}
          <path d="M18 42 Q31 30 44 16 Q60 21 77 34 Q77 58 66 77 Q45 89 27 80 Q11 62 18 42Z" fill="none" stroke="#9BB1E8" strokeOpacity=".12" strokeWidth=".2" />
        </svg>
        {nodes.map((node) => {
          const item = destinations.find((destination) => destination.id === node.id);
          const selected = (hovered || active) === node.id;
          return (
            <div className={`map-node-wrap node-${node.id}`} key={node.id} style={{ left: `${node.x}%`, top: `${node.y}%` }}>
              <Link
                to={item.path}
                className={`map-node ${selected ? 'is-active' : ''} accent-${item.accent}`}
                aria-label={`Explore ${item.name}`}
                onMouseEnter={() => setHovered(node.id)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(node.id)}
                onBlur={() => setHovered(null)}
                onClick={() => setActive(node.id)}
              >
                <span className="node-halo" />
                <span className="node-core">{item.symbol}</span>
                <span className="node-pulse" />
              </Link>
              <span className={`node-label ${selected ? 'label-active' : ''}`} style={{ left: `${node.labelX - node.x}%`, top: `${node.labelY - node.y}%` }}>
                <span className="node-number">{item.number}</span>{item.name}
              </span>
            </div>
          );
        })}
        <div className="map-center-mark" aria-hidden="true">
          <span className="center-orbit center-orbit-a" />
          <span className="center-orbit center-orbit-b" />
          <span className="center-star">✦</span>
        </div>
        <span className="map-caption map-caption-a">MILKY WAY / LOCAL GROUP</span>
        <span className="map-caption map-caption-b">CLICK A STAR TO EXPLORE</span>
      </div>
      <div className="map-selection" aria-live="polite">
        <div className={`selection-symbol accent-${current.accent}`}>{current.symbol}</div>
        <div className="selection-copy">
          <span className="selection-eyebrow">{current.eyebrow}</span>
          <strong>{current.name}</strong>
          <span>{current.description}</span>
        </div>
        <Link className="selection-arrow" to={current.path} aria-label={`Open ${current.name}`}>
          <span>↗</span>
        </Link>
      </div>
      <div className="map-hint"><span className="hint-key">↗</span> Select any glowing node to begin</div>
    </div>
  );
}
