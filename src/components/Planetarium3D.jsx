import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const stars = [
  { name: 'Betelgeuse', fact: 'A red supergiant marking Orion’s shoulder. Its reddish colour comes from its relatively cool surface.', distance: 'About 640 light-years away', x: -1.62, y: 1.2, z: 0.12, size: 0.115, color: 0xffc18f },
  { name: 'Bellatrix', fact: 'A hot blue giant star that marks Orion’s other shoulder.', distance: 'About 250 light-years away', x: 1.42, y: 1.14, z: 0.18, size: 0.09, color: 0xc8dcff },
  { name: 'Meissa', fact: 'A multiple-star system at the head of Orion, also known as Lambda Orionis.', distance: 'Roughly 1,000 light-years away', x: -0.1, y: 1.92, z: -0.05, size: 0.075, color: 0xe1edff },
  { name: 'Alnitak', fact: 'The easternmost star in Orion’s Belt. It is a hot, massive multiple-star system.', distance: 'About 1,260 light-years away', x: -0.48, y: -0.02, z: 0.28, size: 0.09, color: 0xc4ddff },
  { name: 'Alnilam', fact: 'The middle star in Orion’s Belt, a luminous blue supergiant.', distance: 'About 2,000 light-years away', x: 0.05, y: -0.1, z: 0.22, size: 0.105, color: 0xe3efff },
  { name: 'Mintaka', fact: 'The westernmost star in Orion’s Belt, actually a multiple-star system.', distance: 'About 1,200 light-years away', x: 0.58, y: -0.16, z: 0.32, size: 0.085, color: 0xc5ddff },
  { name: 'Saiph', fact: 'A hot blue supergiant that forms one of Orion’s lower corners.', distance: 'About 650 light-years away', x: -1.13, y: -1.48, z: 0.08, size: 0.09, color: 0xc9ddff },
  { name: 'Rigel', fact: 'A brilliant blue-white supergiant marking Orion’s foot and one of the brightest stars in the night sky.', distance: 'About 860 light-years away', x: 1.18, y: -1.42, z: 0.12, size: 0.13, color: 0xb8d5ff }
];
const links = [[0,2],[2,1],[0,3],[1,5],[3,4],[4,5],[3,6],[5,7]];

const nebulaVertex = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`;
const nebulaFragment = `
  varying vec2 vUv;
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  float noise(vec2 p){
    vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);
  }
  float fbm(vec2 p){
    float v=0.0, a=0.5;
    for(int i=0;i<5;i++){ v+=noise(p)*a; p*=2.03; a*=0.5; }
    return v;
  }
  void main(){
    vec2 p=(vUv-0.5)*vec2(1.55,1.0);
    float n=fbm(p*4.2+vec2(uTime*0.018,-uTime*0.012));
    float wisps=fbm(p*9.0+vec2(-uTime*0.012,uTime*0.01));
    float core=exp(-dot(p*vec2(0.88,1.15),p*vec2(0.88,1.15))*3.2);
    float cloud=smoothstep(0.38,0.78,n*0.78+wisps*0.34+core*0.18);
    float wispy=smoothstep(0.46,0.78,wisps+n*0.32);
    float edge=1.0-smoothstep(0.38,0.82,length(p));
    float alpha=(cloud*0.38+wispy*0.16)*edge;
    vec3 color=mix(uColorA,uColorB,clamp(n*0.9+vUv.x*0.18,0.0,1.0));
    color+=vec3(0.12,0.18,0.3)*core*0.35;
    gl_FragColor=vec4(color,alpha*0.78);
  }
`;

export default function Planetarium3D() {
  const hostRef = useRef(null);
  const [selectedStar, setSelectedStar] = useState(null);
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0, 8.2);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.28;
    host.appendChild(renderer.domElement);

    const cosmos = new THREE.Group();
    scene.add(cosmos);

    // Layered, softly illuminated nebula clouds behind the constellation.
    const nebula = new THREE.Group();
    nebula.position.set(0.1, -0.35, -2.8);
    cosmos.add(nebula);
    const cloudLayers = [];
    const cloudSpecs = [
      { w: 7.6, h: 4.5, x: -0.2, y: 0.0, z: 0, a: 0x315caa, b: 0x7b55b2 },
      { w: 6.3, h: 3.8, x: 0.65, y: -0.3, z: -0.12, a: 0x286e94, b: 0x6650a6 },
      { w: 4.9, h: 3.1, x: -0.75, y: 0.35, z: -0.24, a: 0x754b9b, b: 0x3b5c9e }
    ];
    cloudSpecs.forEach((spec, i) => {
      const material = new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 }, uColorA: { value: new THREE.Color(spec.a) }, uColorB: { value: new THREE.Color(spec.b) } },
        vertexShader: nebulaVertex, fragmentShader: nebulaFragment,
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(spec.w, spec.h), material);
      mesh.position.set(spec.x, spec.y, spec.z);
      mesh.rotation.z = (i - 1) * 0.16;
      nebula.add(mesh);
      cloudLayers.push(material);
    });

    // Deep starfield with restrained brightness and varied blue-white tones.
    const dustCount = 2300;
    const positions = new Float32Array(dustCount * 3);
    const colors = new Float32Array(dustCount * 3);
    const palette = [0xa9c7ff, 0xd7e5ff, 0x9caeff, 0xb9a2e8, 0x83c8df];
    for (let i = 0; i < dustCount; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 19;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 11;
      positions[i * 3 + 2] = -3.8 - Math.random() * 17;
      const c = new THREE.Color(palette[Math.floor(Math.random() * palette.length)]);
      colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
    }
    const dustGeometry = new THREE.BufferGeometry();
    dustGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    dustGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const dust = new THREE.Points(dustGeometry, new THREE.PointsMaterial({
      size: 0.022, vertexColors: true, transparent: true, opacity: 0.76,
      sizeAttenuation: true, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    cosmos.add(dust);

    // Sparse foreground stars add depth without clutter.
    const foregroundCount = 140;
    const foregroundPositions = new Float32Array(foregroundCount * 3);
    for (let i = 0; i < foregroundCount; i += 1) {
      foregroundPositions[i * 3] = (Math.random() - 0.5) * 8.5;
      foregroundPositions[i * 3 + 1] = (Math.random() - 0.5) * 5.2;
      foregroundPositions[i * 3 + 2] = -1.5 - Math.random() * 5;
    }
    const foregroundGeometry = new THREE.BufferGeometry();
    foregroundGeometry.setAttribute('position', new THREE.BufferAttribute(foregroundPositions, 3));
    cosmos.add(new THREE.Points(foregroundGeometry, new THREE.PointsMaterial({
      color: 0xe0eaff, size: 0.034, transparent: true, opacity: 0.72,
      sizeAttenuation: true, blending: THREE.AdditiveBlending, depthWrite: false
    })));

    // Orion remains the clear focal point: eight stars and delicate guide lines.
    const constellation = new THREE.Group();
    cosmos.add(constellation);
    const linePositions = [];
    links.forEach(([a, b]) => linePositions.push(stars[a].x, stars[a].y, stars[a].z, stars[b].x, stars[b].y, stars[b].z));
    const lineGeometry = new THREE.BufferGeometry();
    lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    constellation.add(new THREE.LineSegments(lineGeometry, new THREE.LineBasicMaterial({
      color: 0xa8caff, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false
    })));

    const starPulses = [];
    stars.forEach((star, index) => {
      const point = new THREE.Group();
      point.position.set(star.x, star.y, star.z);
      constellation.add(point);
      const core = new THREE.Mesh(new THREE.SphereGeometry(star.size, 32, 32), new THREE.MeshBasicMaterial({ color: star.color }));
      core.userData.star = star;
      point.add(core);

      const halo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: makeRadialTexture(star.color), color: star.color, transparent: true, opacity: 0.8,
        blending: THREE.AdditiveBlending, depthWrite: false
      }));
      halo.scale.set(star.size * 12, star.size * 12, 1);
      point.add(halo);

      const flare = new THREE.Sprite(new THREE.SpriteMaterial({
        map: makeFlareTexture(), color: star.color, transparent: true, opacity: 0.34,
        blending: THREE.AdditiveBlending, depthWrite: false
      }));
      flare.scale.set(star.size * 17, star.size * 17, 1);
      point.add(flare);
      starPulses.push({ halo, flare, phase: index * 0.9 });
    });

    const pointer = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    const onPointerMove = (event) => {
      const rect = host.getBoundingClientRect();
      target.x = ((event.clientX - rect.left) / rect.width - 0.5) * 0.22;
      target.y = ((event.clientY - rect.top) / rect.height - 0.5) * 0.16;
    };
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const onPointerClick = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(constellation.children, true);
      const hit = hits.find((item) => item.object.userData.star);
      if (hit) setSelectedStar(hit.object.userData.star);
    };
    renderer.domElement.addEventListener('click', onPointerClick);
    renderer.domElement.style.cursor = 'pointer';
    host.addEventListener('pointermove', onPointerMove);
    let frame = 0;
    const clock = new THREE.Clock();
    const render = () => {
      const t = clock.getElapsedTime();
      pointer.x += (target.x - pointer.x) * 0.035;
      pointer.y += (target.y - pointer.y) * 0.035;
      if (!reducedMotion) {
        constellation.rotation.y = Math.sin(t * 0.16) * 0.045 + pointer.x;
        constellation.rotation.x = Math.sin(t * 0.12) * 0.025 + pointer.y;
        nebula.rotation.z = Math.sin(t * 0.035) * 0.018;
        cloudLayers.forEach((material, i) => { material.uniforms.uTime.value = t + i * 4.2; });
        dust.rotation.y = t * 0.002;
        starPulses.forEach((item) => {
          const pulse = 1 + Math.sin(t * 1.15 + item.phase) * 0.08;
          item.halo.scale.setScalar(pulse);
          item.flare.material.opacity = 0.26 + (pulse - 0.92) * 0.45;
        });
      } else {
        constellation.rotation.y = pointer.x;
        constellation.rotation.x = pointer.y;
      }
      renderer.render(scene, camera);
      if (!reducedMotion) frame = requestAnimationFrame(render);
    };
    const resize = () => {
      const width = Math.max(host.clientWidth, 1);
      const height = Math.max(host.clientHeight, 1);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      render();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();
    if (!reducedMotion) frame = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      host.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('click', onPointerClick);
      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => { if (material.map) material.map.dispose(); material.dispose(); });
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div className="planetarium-3d stellar-scene" ref={hostRef} aria-label="Stylised three-dimensional Orion constellation against a cinematic nebula and deep starfield">
      <div className="planetarium-label"><span /> DEEP SPACE / LIVE RENDER</div>
      <div className="planetarium-coordinate">ORION · STELLAR ATLAS</div>
      <div className="stellar-nameplate">
        <span className="stellar-index">CONSTELLATION 01</span>
        <strong>ORION</strong>
        <span>THE HUNTER · A WINDOW INTO DEEP SPACE</span>
      </div>
      <div className="planetarium-caption"><strong>Eight stars. An infinite universe.</strong><span>Select any glowing star to uncover its story</span></div>
      {selectedStar && (
        <div className="orion-star-card" role="status" aria-live="polite">
          <button className="orion-star-close" type="button" onClick={() => setSelectedStar(null)} aria-label="Close star information">×</button>
          <span className="orion-card-kicker">ORION / STELLAR PROFILE</span>
          <strong>{selectedStar.name}</strong>
          <p>{selectedStar.fact}</p>
          <span className="orion-card-distance">{selectedStar.distance}</span>
        </div>
      )}
    </div>
  );
}

function makeRadialTexture(color) {
  const canvas = document.createElement('canvas');
  canvas.width = 128; canvas.height = 128;
  const context = canvas.getContext('2d');
  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, '#ffffff');
  gradient.addColorStop(0.12, '#ffffff');
  gradient.addColorStop(0.3, colorToCss(color, 0.5));
  gradient.addColorStop(1, colorToCss(color, 0));
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makeFlareTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128; canvas.height = 128;
  const context = canvas.getContext('2d');
  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(255,255,255,0.95)');
  gradient.addColorStop(0.025, 'rgba(255,255,255,0.8)');
  gradient.addColorStop(0.1, 'rgba(210,225,255,0.24)');
  gradient.addColorStop(0.5, 'rgba(150,190,255,0.035)');
  gradient.addColorStop(1, 'rgba(150,190,255,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

function colorToCss(hex, alpha) {
  const color = new THREE.Color(hex);
  return `rgba(${Math.round(color.r * 255)},${Math.round(color.g * 255)},${Math.round(color.b * 255)},${alpha})`;
}
