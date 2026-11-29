
import { useState } from 'react';
import { Link } from 'react-router-dom';

const worlds = [
  {
    id: 'sun', name: 'The Sun', type: 'G2 V · Yellow dwarf star',
    intro: 'The star at the heart of our neighbourhood. Its gravity holds the solar system together.',
    diameter: '1.39 million km', distance: 'Centre of the system', orbit: '—',
    rotation: 'About 25 Earth days at its equator', moons: '—',
    fact: 'The Sun contains about 99.8% of all the mass in the solar system. Its core reaches around 15 million °C.',
    x: 13, y: 50, size: 104, color: '#ffbd67'
  },
  {
    id: 'mercury', name: 'Mercury', type: 'Terrestrial · Rocky planet',
    intro: 'The smallest planet, racing around the Sun faster than any other planet.',
    diameter: '4,879 km', distance: '57.9 million km · 0.39 AU', orbit: '88 Earth days',
    rotation: '58.6 Earth days', moons: '0',
    fact: 'Mercury has almost no atmosphere to hold heat, so its surface experiences extreme temperature swings between day and night.',
    x: 23, y: 50, size: 18, color: '#b8b2aa'
  },
  {
    id: 'venus', name: 'Venus', type: 'Terrestrial · Rocky planet',
    intro: 'A world wrapped in thick clouds, with a surface hot enough to melt lead.',
    diameter: '12,104 km', distance: '108.2 million km · 0.72 AU', orbit: '224.7 Earth days',
    rotation: '243 Earth days · retrograde', moons: '0',
    fact: 'Venus is the hottest planet. Its dense atmosphere traps heat in an extreme greenhouse effect.',
    x: 32, y: 28, size: 27, color: '#e8bd83'
  },
  {
    id: 'earth', name: 'Earth', type: 'Terrestrial · Rocky planet',
    intro: 'Our pale blue home: the only world where life is currently known to exist.',
    diameter: '12,756 km', distance: '149.6 million km · 1 AU', orbit: '365.2 days',
    rotation: '23.9 hours', moons: '1',
    fact: 'Liquid water covers most of Earth’s surface. Our atmosphere and magnetic field help make the planet habitable.',
    x: 42, y: 72, size: 29, color: '#69aef6'
  },
  {
    id: 'mars', name: 'Mars', type: 'Terrestrial · Rocky planet',
    intro: 'A cold desert world with ancient river valleys, giant volcanoes and polar ice.',
    diameter: '6,792 km', distance: '228 million km · 1.52 AU', orbit: '687 Earth days',
    rotation: '24.6 hours', moons: '2',
    fact: 'A day on Mars, called a sol, is only about 40 minutes longer than a day on Earth.',
    x: 53, y: 33, size: 23, color: '#dc795d'
  },
  {
    id: 'jupiter', name: 'Jupiter', type: 'Gas giant',
    intro: 'The largest planet, a colossal world of cloud bands, powerful storms and many moons.',
    diameter: '142,984 km', distance: '778.5 million km · 5.20 AU', orbit: '11.86 Earth years',
    rotation: '9.9 hours', moons: '95',
    fact: 'Jupiter’s Great Red Spot is a giant storm that has been observed for centuries.',
    x: 64, y: 75, size: 58, color: '#d8ad82'
  },
  {
    id: 'saturn', name: 'Saturn', type: 'Gas giant',
    intro: 'A giant planet surrounded by a spectacular system of rings made mostly of ice and rocky material.',
    diameter: '120,536 km', distance: '1.432 billion km · 9.58 AU', orbit: '29.45 Earth years',
    rotation: '10.7 hours', moons: '274',
    fact: 'Saturn’s rings are extremely wide but remarkably thin compared with their span across space.',
    x: 75, y: 24, size: 52, color: '#e6c995'
  },
  {
    id: 'uranus', name: 'Uranus', type: 'Ice giant',
    intro: 'A pale blue ice giant that rotates on its side, giving it some of the most unusual seasons in the solar system.',
    diameter: '51,118 km', distance: '2.867 billion km · 19.2 AU', orbit: '83.8 Earth years',
    rotation: '17.2 hours · retrograde', moons: '28',
    fact: 'Uranus has an axial tilt of about 98 degrees, so it essentially rolls around the Sun on its side.',
    x: 84, y: 68, size: 35, color: '#8bd7dc'
  },
  {
    id: 'neptune', name: 'Neptune', type: 'Ice giant',
    intro: 'A distant, deep-blue world where supersonic winds sweep through a cold atmosphere.',
    diameter: '49,528 km', distance: '4.515 billion km · 30.1 AU', orbit: '163.7 Earth years',
    rotation: '16.1 hours', moons: '16',
    fact: 'Neptune is the most distant of the eight planets and takes almost 165 Earth years to orbit the Sun.',
    x: 93, y: 40, size: 34, color: '#6088ed'
  }
];

const orbitRings = [
  { id: 'orbit-mercury', width: '20%', height: '18%' },
  { id: 'orbit-venus', width: '40%', height: '34%' },
  { id: 'orbit-earth', width: '60%', height: '42%' },
  { id: 'orbit-mars', width: '84%', height: '50%' },
  { id: 'orbit-jupiter', width: '106%', height: '58%' },
  { id: 'orbit-saturn', width: '128%', height: '66%' },
  { id: 'orbit-uranus', width: '148%', height: '74%' },
  { id: 'orbit-neptune', width: '164%', height: '82%' }
];

export default function SolarSystemExplorer() {
  const [selectedId, setSelectedId] = useState('earth');
  const [answerOpen, setAnswerOpen] = useState(false);
  const selected = worlds.find((world) => world.id === selectedId) || worlds[3];

  const chooseWorld = (id) => {
    setSelectedId(id);
  };

  const stats = [
    { label: 'Equatorial diameter', value: selected.diameter },
    { label: 'Mean distance from Sun', value: selected.distance },
    { label: 'Orbital period', value: selected.orbit },
    { label: 'Rotation period', value: selected.rotation },
    { label: 'Known moons', value: selected.moons }
  ];

  return (
    <main className="solar-explorer-page">
      <div className="solar-page-shell">
        <Link to="/" className="solar-back-link">← Back to constellation</Link>

        <section className="solar-intro">
          <div>
            <span className="eyebrow solar-eyebrow"><span className="live-dot" /> DESTINATION 01 / OUR COSMIC NEIGHBOURHOOD</span>
            <h1>One star.<br /><span>Eight worlds.</span></h1>
          </div>
          <div className="solar-intro-aside">
            <p>Travel outward from the Sun and meet the planets that share our corner of the Milky Way. Select a world to open its field notes.</p>
            <div className="solar-intro-meta"><span>01 STAR</span><i /> <span>08 PLANETS</span><i /> <span>COUNTLESS DISCOVERIES</span></div>
          </div>
        </section>

        <section className="solar-explorer-grid" aria-label="Interactive solar system explorer">
          <div className="solar-scene-column">
            <div className="solar-stage">
              <div className="solar-stage-glow" />
              <div className="solar-stage-topline">
                <span><i /> ORRERY / LIVE SELECTION</span>
                <span>LOCAL SYSTEM · 001</span>
              </div>
              <div className="solar-orbit-field" aria-label="Illustrative layout of the Sun and eight planets">
                {orbitRings.map((ring) => (
                  <span
                    key={ring.id}
                    className="solar-orbit-ring"
                    style={{ width: ring.width, height: ring.height }}
                  />
                ))}
                {worlds.map((world) => (
                  <button
                    type="button"
                    key={world.id}
                    className={'solar-body-node solar-node-' + world.id + (selectedId === world.id ? ' is-selected' : '')}
                    style={{
                      left: world.x + '%',
                      top: world.y + '%',
                      '--body-size': world.size + 'px',
                      '--body-color': world.color
                    }}
                    onClick={() => chooseWorld(world.id)}
                    aria-label={'Explore ' + world.name}
                    aria-pressed={selectedId === world.id}
                  >
                    <span className={'solar-planet-sphere solar-sphere-' + world.id} />
                    <span className="solar-body-label">{world.name.replace('The ', '')}</span>
                  </button>
                ))}
              </div>
              <div className="solar-stage-footnote"><span>✦</span> Select a planet to explore · Orbits and planet sizes are not to scale</div>
            </div>

            <div className="solar-world-selector">
              <div className="solar-selector-heading">
                <span className="eyebrow">CHOOSE YOUR WORLD</span>
                <span>{String(worlds.findIndex((world) => world.id === selectedId) + 1).padStart(2, '0')} / 09</span>
              </div>
              <div className="solar-selector-list">
                {worlds.map((world) => (
                  <button
                    type="button"
                    key={world.id}
                    className={'solar-selector-button' + (selectedId === world.id ? ' is-active' : '')}
                    onClick={() => chooseWorld(world.id)}
                    aria-pressed={selectedId === world.id}
                  >
                    <span className={'solar-selector-dot solar-dot-' + world.id} />
                    {world.name.replace('The ', '')}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <aside className="solar-dossier" aria-live="polite">
            <div className="solar-dossier-topline">
              <span className="eyebrow">CELESTIAL FIELD NOTES</span>
              <span className="solar-record-id">SOL / {String(worlds.findIndex((world) => world.id === selectedId) + 1).padStart(2, '0')}</span>
            </div>
            <div className="solar-dossier-art">
              <span className="solar-dossier-halo" />
              <span className={'solar-dossier-sphere solar-sphere-' + selected.id} />
            </div>
            <span className="solar-world-type">{selected.type}</span>
            <h2>{selected.name}</h2>
            <p className="solar-world-intro">{selected.intro}</p>
            <div className="solar-stat-grid">
              {stats.map((stat) => (
                <div className="solar-stat" key={stat.label}>
                  <span>{stat.label}</span>
                  <strong>{stat.value}</strong>
                </div>
              ))}
            </div>
            <div className="solar-fact-box">
              <span className="eyebrow">A LITTLE SOMETHING TO KNOW</span>
              <p>{selected.fact}</p>
            </div>
          </aside>
        </section>

        <section className="solar-lower-grid">
          <article className="solar-quick-check">
            <span className="eyebrow">COSMIC CHECKPOINT / 01</span>
            <h3>Which planet is the <em>hottest</em>?</h3>
            <p>It is not the closest planet to the Sun. Take a guess before revealing the answer.</p>
            <button type="button" className="solar-reveal-button" onClick={() => setAnswerOpen((open) => !open)}>
              {answerOpen ? 'Hide answer' : 'Reveal answer'} <span>{answerOpen ? '−' : '↗'}</span>
            </button>
            {answerOpen && (
              <div className="solar-answer">
                <strong>Venus.</strong> Its dense atmosphere traps heat through an intense greenhouse effect, giving it an average surface temperature of about 464°C.
              </div>
            )}
          </article>

          <article className="solar-beyond-panel">
            <span className="eyebrow">BEYOND THE EIGHT</span>
            <h3>There is more out there.</h3>
            <p>Five officially recognised dwarf planets are part of our solar system too:</p>
            <div className="solar-dwarf-list">
              {['Ceres', 'Pluto', 'Haumea', 'Makemake', 'Eris'].map((name) => <span key={name}>{name}</span>)}
            </div>
            <a href="https://science.nasa.gov/solar-system/planets/dwarf-planets/" target="_blank" rel="noreferrer">Explore dwarf planets <span>↗</span></a>
          </article>
        </section>

        <section className="solar-source-notes">
          <div>
            <span className="eyebrow">RESEARCH NOTES</span>
            <p>Planetary measurements are rounded. Moon counts follow the NASA GSFC fact sheet and can change as new moons are confirmed. The orrery is an illustrative visualisation, not a scale model.</p>
          </div>
          <div className="solar-source-links">
            <a href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/" target="_blank" rel="noreferrer">NASA planetary fact sheet ↗</a>
            <a href="https://science.nasa.gov/solar-system/planets/" target="_blank" rel="noreferrer">NASA · About the planets ↗</a>
            <a href="https://science.nasa.gov/sun/facts/" target="_blank" rel="noreferrer">NASA · The Sun ↗</a>
          </div>
        </section>
      </div>
    </main>
  );
}
