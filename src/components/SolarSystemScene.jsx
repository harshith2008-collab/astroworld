import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const ORBITS = {
  mercury: { distance: 4.1, radius: 0.18, speed: 0.82, rotation: 0.006 },
  venus:   { distance: 5.7, radius: 0.29, speed: 0.58, rotation: 0.002 },
  earth:   { distance: 7.4, radius: 0.32, speed: 0.48, rotation: 0.025 },
  mars:    { distance: 9.2, radius: 0.24, speed: 0.38, rotation: 0.023 },
  jupiter: { distance: 12.7, radius: 0.88, speed: 0.21, rotation: 0.055 },
  saturn:  { distance: 16.3, radius: 0.74, speed: 0.15, rotation: 0.05 },
  uranus:  { distance: 19.6, radius: 0.53, speed: 0.105, rotation: 0.032 },
  neptune: { distance: 22.6, radius: 0.51, speed: 0.082, rotation: 0.03 }
};

const MAPS = {
  mercury: '/assets/solar-system/mercury.jpg',
  venus: '/assets/solar-system/venus.jpg',
  earth: '/assets/solar-system/earth.jpg',
  mars: '/assets/solar-system/mars.jpg',
  jupiter: '/assets/solar-system/jupiter.jpg'
};

function makeCanvasTexture(draw, width = 1024, height = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  draw(ctx, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function makeAtmosphereTexture(kind) {
  return makeCanvasTexture((ctx, w, h) => {
    const palettes = {
      saturn: ['#6f543e', '#d5bb8a', '#ad8c62', '#e4d1a8', '#876849', '#c9ae7d'],
      uranus: ['#78cbd0', '#b0e8e6', '#6db8c6', '#9edbdc', '#5e9ead'],
      neptune: ['#153b9c', '#3d70df', '#80a9ef', '#244bb7', '#5a8be9']
    };
    const bands = palettes[kind];
    const base = ctx.createLinearGradient(0, 0, 0, h);
    bands.forEach((color, i) => base.addColorStop(i / (bands.length - 1), color));
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 34; i++) {
      const y = (i / 34) * h + Math.sin(i * 1.7) * 5;
      const height = 2 + (i % 5) * 2;
      ctx.globalAlpha = 0.08 + (i % 4) * 0.025;
      ctx.fillStyle = i % 2 ? '#f5e7c7' : '#07152e';
      ctx.fillRect(0, y, w, height);
    }
    if (kind === 'neptune') {
      ctx.globalAlpha = 0.34;
      ctx.fillStyle = '#102b78';
      ctx.beginPath();
      ctx.ellipse(w * 0.63, h * 0.55, w * 0.07, h * 0.09, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = '#d4edff';
      ctx.beginPath();
      ctx.ellipse(w * 0.3, h * 0.3, w * 0.16, h * 0.025, 0.04, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    const image = ctx.getImageData(0, 0, w, h);
    let seed = kind.length * 113;
    for (let i = 0; i < image.data.length; i += 4) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const grain = ((seed >>> 24) - 128) * 0.055;
      image.data[i] = Math.max(0, Math.min(255, image.data[i] + grain));
      image.data[i + 1] = Math.max(0, Math.min(255, image.data[i + 1] + grain));
      image.data[i + 2] = Math.max(0, Math.min(255, image.data[i + 2] + grain));
    }
    ctx.putImageData(image, 0, 0);
  });
}

function makeSunTexture() {
  return makeCanvasTexture((ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#ffe9a1');
    g.addColorStop(.22, '#ffb34d');
    g.addColorStop(.55, '#ed642a');
    g.addColorStop(1, '#9b2e20');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 240; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const r = 2 + Math.random() * 19;
      const glow = ctx.createRadialGradient(x, y, 0, x, y, r);
      glow.addColorStop(0, Math.random() > .5 ? 'rgba(255,245,180,.55)' : 'rgba(255,85,25,.34)');
      glow.addColorStop(1, 'rgba(255,100,30,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
  });
}

function makeRingTexture() {
  return makeCanvasTexture((ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const bands = [
      [0.00, '#7d684e', .16], [.08, '#e1d0a9', .56], [.15, '#493c32', .18],
      [.23, '#d6c39c', .62], [.32, '#a18b69', .4], [.39, '#efe0bd', .75],
      [.48, '#5d5143', .22], [.56, '#d6c49d', .72], [.68, '#8e795a', .46],
      [.77, '#ead8b1', .7], [.9, '#75624b', .25], [1, '#cbb58c', .58]
    ];
    for (let i = 0; i < bands.length - 1; i++) {
      const [p, color, alpha] = bands[i];
      const next = bands[i + 1][0];
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.fillRect(0, p * h, w, (next - p) * h + 1);
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 900; i++) {
      const y = Math.random() * h;
      ctx.globalAlpha = .025 + Math.random() * .08;
      ctx.fillStyle = Math.random() > .5 ? '#fff2d2' : '#201b19';
      ctx.fillRect(0, y, w, 1 + Math.random() * 2);
    }
    ctx.globalAlpha = 1;
  }, 1024, 128);
}

function makeNebulaTexture(tint) {
  const width = 640;
  const height = 384;
  return makeCanvasTexture((ctx, w, h) => {
    // Smooth multi-scale noise creates cloud-like structure instead of overlapping blurry blobs.
    let seed = tint === 'violet' ? 7391 : 28411;
    const random = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const smooth = (t) => t * t * (3 - 2 * t);
    const noise = (x, y, columns, rows, grid) => {
      const gx = x / w * columns;
      const gy = y / h * rows;
      const ix = Math.floor(gx);
      const iy = Math.floor(gy);
      const fx = smooth(gx - ix);
      const fy = smooth(gy - iy);
      const at = (xx, yy) => grid[(Math.max(0, Math.min(rows, yy)) * (columns + 1)) + Math.max(0, Math.min(columns, xx))];
      const a = at(ix, iy) * (1 - fx) + at(ix + 1, iy) * fx;
      const b = at(ix, iy + 1) * (1 - fx) + at(ix + 1, iy + 1) * fx;
      return a * (1 - fy) + b * fy;
    };
    const layers = [
      { c: 4, r: 3, weight: .48 },
      { c: 9, r: 6, weight: .27 },
      { c: 19, r: 12, weight: .16 },
      { c: 38, r: 23, weight: .09 }
    ].map(({ c, r, weight }) => ({
      c, r, weight,
      grid: Array.from({ length: (c + 1) * (r + 1) }, random)
    }));
    const image = ctx.createImageData(w, h);
    const blue = tint !== 'violet';
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let density = 0;
        for (const layer of layers) density += noise(x, y, layer.c, layer.r, layer.grid) * layer.weight;
        // Keep most of the canvas transparent; only the soft upper-density clouds remain visible.
        const cloud = Math.max(0, Math.min(1, (density - .48) / .25));
        const alpha = Math.pow(cloud, 1.65) * (blue ? .27 : .16);
        const i = (y * w + x) * 4;
        const variation = Math.max(0, Math.min(1, (density - .48) / .52));
        image.data[i] = blue ? 34 + variation * 25 : 60 + variation * 18;
        image.data[i + 1] = blue ? 69 + variation * 48 : 48 + variation * 27;
        image.data[i + 2] = blue ? 124 + variation * 72 : 116 + variation * 78;
        image.data[i + 3] = Math.round(alpha * 255);
      }
    }
    ctx.putImageData(image, 0, 0);
    // Fine, faint filaments add depth without turning the background into a bright blue sheet.
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.filter = 'blur(13px)';
    for (let i = 0; i < 12; i++) {
      const x = random() * w;
      const y = random() * h;
      const length = 70 + random() * 210;
      ctx.beginPath();
      ctx.moveTo(x - length * .5, y + random() * 20);
      ctx.bezierCurveTo(x - length * .2, y - 22, x + length * .18, y + 24, x + length * .5, y - 5);
      ctx.strokeStyle = blue ? 'rgba(95,145,205,.045)' : 'rgba(135,115,205,.035)';
      ctx.lineWidth = 3 + random() * 8;
      ctx.stroke();
    }
    ctx.restore();
  }, width, height);
}

function makeLabel(text) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  ctx.font = '500 34px Arial';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(221,232,255,.92)';
  ctx.shadowColor = 'rgba(115,159,255,.85)';
  ctx.shadowBlur = 18;
  ctx.fillText(text.toUpperCase(), 256, 56);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export default function SolarSystemScene({ worlds, selectedId, onSelect }) {
  const mountRef = useRef(null);
  const apiRef = useRef(null);
  const hasInitialisedSelection = useRef(false);
  const onSelectRef = useRef(onSelect);
  const [webglError, setWebglError] = useState(false);
  onSelectRef.current = onSelect;

  useEffect(() => {
    const host = mountRef.current;
    if (!host) return undefined;

    let renderer;
    let composer;
    let controlsInstance;
    let sceneInstance;
    let animationFrame = 0;
    let observer;
    let disposed = false;

    try {
      const scene = new THREE.Scene();
      sceneInstance = scene;
      scene.background = new THREE.Color('#02040b');
      scene.fog = new THREE.FogExp2('#030713', 0.0045);

      const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 180);
      camera.position.set(0, 24, 36);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 0.94;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.domElement.className = 'solar-system-canvas';
      renderer.domElement.setAttribute('aria-label', 'Interactive three-dimensional solar system. Drag to rotate, scroll to zoom, and click a celestial body to inspect it.');
      host.appendChild(renderer.domElement);

      const controls = new OrbitControls(camera, renderer.domElement);
      controlsInstance = controls;
      controls.enableDamping = true;
      controls.dampingFactor = 0.055;
      controls.enablePan = false;
      controls.minDistance = 8;
      controls.maxDistance = 85;
      controls.maxPolarAngle = Math.PI * 0.48;
      controls.minPolarAngle = 0.12;
      controls.target.set(0, 0, 0);
      controls.update();

      scene.add(new THREE.AmbientLight(0x9ab6ef, 0.30));
      const sunLight = new THREE.PointLight(0xffd6a0, 1800, 0, 2);
      sunLight.position.set(0, 0, 0);
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(1024, 1024);
      sunLight.shadow.bias = -0.00015;
      scene.add(sunLight);

      const fillLight = new THREE.DirectionalLight(0x789bdc, 0.28);
      fillLight.position.set(-18, 8, -12);
      scene.add(fillLight);

      const starCount = 3600;
      const starPositions = new Float32Array(starCount * 3);
      const starColors = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i++) {
        const radius = 42 + Math.random() * 105;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
        starPositions[i * 3 + 1] = radius * Math.cos(phi);
        starPositions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
        const tint = Math.random();
        starColors[i * 3] = tint > .83 ? .62 : .72 + Math.random() * .28;
        starColors[i * 3 + 1] = tint > .83 ? .73 : .8 + Math.random() * .2;
        starColors[i * 3 + 2] = tint > .83 ? 1 : .92 + Math.random() * .08;
      }
      const starGeometry = new THREE.BufferGeometry();
      starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
      starGeometry.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
      const starField = new THREE.Points(starGeometry, new THREE.PointsMaterial({
        size: 0.075, vertexColors: true, transparent: true, opacity: .58, sizeAttenuation: true, depthWrite: false
      }));
      scene.add(starField);

      // A second layer of individually resolved stars: soft diffraction spikes and a bright core.
      const starSpriteTexture = makeCanvasTexture((ctx, w, h) => {
        const cx = w / 2;
        const cy = h / 2;
        const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, w * .48);
        halo.addColorStop(0, 'rgba(255,255,255,1)');
        halo.addColorStop(.045, 'rgba(230,242,255,.95)');
        halo.addColorStop(.16, 'rgba(160,198,255,.34)');
        halo.addColorStop(.48, 'rgba(112,157,255,.08)');
        halo.addColorStop(1, 'rgba(90,130,255,0)');
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, w, h);
        const spike = ctx.createLinearGradient(0, 0, 0, h);
        spike.addColorStop(0, 'rgba(255,255,255,0)');
        spike.addColorStop(.5, 'rgba(255,255,255,.72)');
        spike.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = spike;
        ctx.fillRect(cx - 1, 5, 2, h - 10);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(Math.PI / 2);
        ctx.fillStyle = spike;
        ctx.fillRect(-1, -cy + 5, 2, h - 10);
        ctx.restore();
        ctx.beginPath();
        ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
      }, 128, 128);
      const brightStarCount = 260;
      const brightStarPositions = new Float32Array(brightStarCount * 3);
      const brightStarColors = new Float32Array(brightStarCount * 3);
      for (let i = 0; i < brightStarCount; i++) {
        const radius = 40 + Math.random() * 95;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        brightStarPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
        brightStarPositions[i * 3 + 1] = radius * Math.cos(phi);
        brightStarPositions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
        const tint = Math.random();
        const color = tint > .84 ? new THREE.Color('#ffd9b0') : tint > .48 ? new THREE.Color('#b9d5ff') : new THREE.Color('#f4f7ff');
        brightStarColors[i * 3] = color.r;
        brightStarColors[i * 3 + 1] = color.g;
        brightStarColors[i * 3 + 2] = color.b;
      }
      const brightStarGeometry = new THREE.BufferGeometry();
      brightStarGeometry.setAttribute('position', new THREE.BufferAttribute(brightStarPositions, 3));
      brightStarGeometry.setAttribute('color', new THREE.BufferAttribute(brightStarColors, 3));
      const brightStarField = new THREE.Points(brightStarGeometry, new THREE.PointsMaterial({
        map: starSpriteTexture, size: .58, vertexColors: true, transparent: true, opacity: .78,
        alphaTest: .015, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
      }));
      scene.add(brightStarField);

      const nebulaGroup = new THREE.Group();
      const nebulaMaterial = (texture, opacity) => new THREE.MeshBasicMaterial({
        map: texture, transparent: true, opacity, depthWrite: false, blending: THREE.NormalBlending, side: THREE.DoubleSide, toneMapped: false
      });
      const nebulaA = new THREE.Mesh(new THREE.PlaneGeometry(90, 42), nebulaMaterial(makeNebulaTexture('blue'), .72));
      nebulaA.position.set(-8, 19, -43);
      nebulaA.rotation.z = -.31;
      nebulaGroup.add(nebulaA);
      const nebulaB = new THREE.Mesh(new THREE.PlaneGeometry(72, 38), nebulaMaterial(makeNebulaTexture('violet'), .48));
      nebulaB.position.set(34, -13, -59);
      nebulaB.rotation.z = .22;
      nebulaGroup.add(nebulaB);
      scene.add(nebulaGroup);

      const clickableMeshes = [];
      const sunGroup = new THREE.Group();
      const sunTexture = makeSunTexture();
      const sun = new THREE.Mesh(
        new THREE.SphereGeometry(1.75, 96, 72),
        new THREE.MeshBasicMaterial({ map: sunTexture, color: 0xffd59b })
      );
      sun.castShadow = false;
      sun.userData.worldId = 'sun';
      clickableMeshes.push(sun);
      sunGroup.add(sun);
      const sunLabel = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeLabel('The Sun'), transparent: true, depthWrite: false, opacity: .9 }));
      sunLabel.scale.set(2.5, .46, 1);
      sunLabel.position.set(0, 2.55, 0);
      sunGroup.add(sunLabel);

      const corona = new THREE.Mesh(
        new THREE.SphereGeometry(2.12, 64, 48),
        new THREE.ShaderMaterial({
          transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
          uniforms: { glowColor: { value: new THREE.Color('#ff9b48') } },
          vertexShader: 'varying vec3 vNormal; varying vec3 vWorld; void main(){ vNormal=normalize(normalMatrix*normal); vec4 w=modelMatrix*vec4(position,1.0); vWorld=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
          fragmentShader: 'uniform vec3 glowColor; varying vec3 vNormal; varying vec3 vWorld; void main(){ vec3 viewDir=normalize(cameraPosition-vWorld); float rim=pow(1.0-max(dot(normalize(vNormal),viewDir),0.0),2.1); gl_FragColor=vec4(glowColor, rim*.7); }'
        })
      );
      sunGroup.add(corona);

      const sunHaloTexture = makeCanvasTexture((ctx, w, h) => {
        const g = ctx.createRadialGradient(w / 2, h / 2, 3, w / 2, h / 2, w / 2);
        g.addColorStop(0, 'rgba(255,222,156,.48)');
        g.addColorStop(.24, 'rgba(255,153,71,.25)');
        g.addColorStop(.55, 'rgba(255,108,44,.08)');
        g.addColorStop(1, 'rgba(255,100,40,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }, 512, 512);
      const sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: sunHaloTexture, color: 0xffb36d, transparent: true, opacity: .58,
        blending: THREE.AdditiveBlending, depthWrite: false
      }));
      sunHalo.scale.set(9, 9, 1);
      sunGroup.add(sunHalo);
      scene.add(sunGroup);

      const loader = new THREE.TextureLoader();
      const loadedTextures = [];
      const fallbackTextures = {
        saturn: makeAtmosphereTexture('saturn'),
        uranus: makeAtmosphereTexture('uranus'),
        neptune: makeAtmosphereTexture('neptune')
      };
      const planetGroups = {};
      const orbitMaterials = {};
      const labelSprites = {};

      Object.entries(ORBITS).forEach(([id, data], index) => {
        const points = [];
        const segments = 240;
        for (let i = 0; i <= segments; i++) {
          const angle = (i / segments) * Math.PI * 2;
          points.push(new THREE.Vector3(Math.cos(angle) * data.distance, 0, Math.sin(angle) * data.distance));
        }
        const orbitGeometry = new THREE.BufferGeometry().setFromPoints(points);
        const orbitMaterial = new THREE.LineBasicMaterial({
          color: 0x7e91c2, transparent: true, opacity: .17, depthWrite: false
        });
        const orbitLine = new THREE.LineLoop(orbitGeometry, orbitMaterial);
        scene.add(orbitLine);
        orbitMaterials[id] = orbitMaterial;

        const pivot = new THREE.Group();
        scene.add(pivot);
        const geometry = new THREE.SphereGeometry(data.radius, 72, 56);
        const mapPath = MAPS[id];
        const texture = mapPath ? loader.load(mapPath, undefined, undefined, () => {}) : fallbackTextures[id];
        if (mapPath) {
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 12);
          loadedTextures.push(texture);
        }
        const material = new THREE.MeshStandardMaterial({
          map: texture || null,
          color: mapPath ? 0xffffff : 0xffffff,
          roughness: id === 'earth' ? .84 : .92,
          metalness: 0.0
        });
        const planet = new THREE.Mesh(geometry, material);
        planet.position.x = data.distance;
        planet.castShadow = true;
        planet.receiveShadow = true;
        planet.userData.worldId = id;
        pivot.add(planet);
        clickableMeshes.push(planet);
        planetGroups[id] = { pivot, planet, data, phase: index * .73 };

        if (id === 'earth' || id === 'venus' || id === 'uranus' || id === 'neptune') {
          const atmosphereColor = {
            earth: '#6daeff', venus: '#f1c58d', uranus: '#79d9e7', neptune: '#4779ff'
          }[id];
          const atmosphere = new THREE.Mesh(
            new THREE.SphereGeometry(data.radius * 1.075, 48, 36),
            new THREE.ShaderMaterial({
              transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
              uniforms: { glowColor: { value: new THREE.Color(atmosphereColor) } },
              vertexShader: 'varying vec3 vNormal; varying vec3 vWorld; void main(){ vNormal=normalize(normalMatrix*normal); vec4 w=modelMatrix*vec4(position,1.0); vWorld=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
              fragmentShader: 'uniform vec3 glowColor; varying vec3 vNormal; varying vec3 vWorld; void main(){ vec3 v=normalize(cameraPosition-vWorld); float rim=pow(1.0-max(dot(normalize(vNormal),v),0.0),3.0); gl_FragColor=vec4(glowColor,rim*.52); }'
            })
          );
          planet.add(atmosphere);
        }

        if (id === 'saturn') {
          const ringTexture = makeRingTexture();
          const ring = new THREE.Mesh(
            new THREE.RingGeometry(data.radius * 1.24, data.radius * 2.18, 192, 8),
            new THREE.MeshStandardMaterial({
              map: ringTexture, color: 0xe2cfaa, side: THREE.DoubleSide,
              transparent: true, opacity: .9, roughness: 1, metalness: 0, depthWrite: false
            })
          );
          ring.rotation.x = -Math.PI / 2;
          ring.rotation.z = .13;
          ring.castShadow = true;
          ring.receiveShadow = true;
          planet.add(ring);
          const innerRing = new THREE.Mesh(
            new THREE.RingGeometry(data.radius * 1.12, data.radius * 1.25, 192),
            new THREE.MeshBasicMaterial({ color: 0x6e5b47, side: THREE.DoubleSide, transparent: true, opacity: .45 })
          );
          innerRing.rotation.x = -Math.PI / 2;
          innerRing.rotation.z = .13;
          planet.add(innerRing);
        }

        if (id === 'jupiter') {
          const spot = new THREE.Mesh(
            new THREE.SphereGeometry(data.radius * 1.002, 64, 48),
            new THREE.MeshBasicMaterial({ color: 0x9c4d32, transparent: true, opacity: .0 })
          );
          planet.add(spot);
        }

        const label = new THREE.Sprite(new THREE.SpriteMaterial({
          map: makeLabel(id), transparent: true, depthWrite: false, opacity: .84
        }));
        label.scale.set(2.05, .38, 1);
        label.position.set(data.distance, data.radius + .56, 0);
        pivot.add(label);
        labelSprites[id] = label;
      });

      const asteroidBelt = new THREE.Group();
      const asteroidCount = 1300;
      const asteroidPositions = new Float32Array(asteroidCount * 3);
      for (let i = 0; i < asteroidCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const radius = 10.35 + Math.random() * 1.2;
        asteroidPositions[i * 3] = Math.cos(angle) * radius;
        asteroidPositions[i * 3 + 1] = (Math.random() - .5) * .12;
        asteroidPositions[i * 3 + 2] = Math.sin(angle) * radius;
      }
      const asteroidGeometry = new THREE.BufferGeometry();
      asteroidGeometry.setAttribute('position', new THREE.BufferAttribute(asteroidPositions, 3));
      asteroidBelt.add(new THREE.Points(asteroidGeometry, new THREE.PointsMaterial({
        color: 0x9a8c7d, size: .035, transparent: true, opacity: .6, sizeAttenuation: true
      })));
      scene.add(asteroidBelt);

      const selectionRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.35, .022, 8, 128),
        new THREE.MeshBasicMaterial({ color: 0xa9c6ff, transparent: true, opacity: .95 })
      );
      selectionRing.rotation.x = Math.PI / 2;
      selectionRing.visible = false;
      scene.add(selectionRing);

      const composerInstance = new EffectComposer(renderer);
      composerInstance.addPass(new RenderPass(scene, camera));
      const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), .42, .30, .72);
      composerInstance.addPass(bloom);
      composerInstance.addPass(new OutputPass());
      composer = composerInstance;

      const raycaster = new THREE.Raycaster();
      raycaster.params.Points.threshold = .12;
      const pointer = new THREE.Vector2();
      let pointerDown = null;
      const focusTarget = new THREE.Vector3();
      const desiredFocus = new THREE.Vector3();
      let focusActive = false;

      const handlePointerDown = (event) => { pointerDown = { x: event.clientX, y: event.clientY }; };
      const handlePointerUp = (event) => {
        if (!pointerDown) return;
        const moved = Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y);
        pointerDown = null;
        if (moved > 6) return;
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(clickableMeshes, false);
        if (hits.length) {
          const id = hits[0].object.userData.worldId;
          if (id) onSelectRef.current?.(id);
        }
      };
      renderer.domElement.addEventListener('pointerdown', handlePointerDown);
      renderer.domElement.addEventListener('pointerup', handlePointerUp);

      const resize = () => {
        if (disposed) return;
        const width = Math.max(1, host.clientWidth);
        const height = Math.max(1, host.clientHeight);
        camera.aspect = width / height;
        if (width < 700) {
          camera.fov = 70;
          camera.position.set(0, 28, 40);
        } else {
          camera.fov = 45;
          camera.position.set(0, 24, 36);
        }
        camera.updateProjectionMatrix();
        controls.update();
        renderer.setSize(width, height, false);
        composerInstance.setSize(width, height);
      };
      observer = new ResizeObserver(resize);
      observer.observe(host);
      resize();

      let currentSelectedId = selectedId;
      const initialEntry = planetGroups[selectedId];
      selectionRing.visible = true;
      if (initialEntry) {
        initialEntry.planet.getWorldPosition(selectionRing.position);
        selectionRing.scale.setScalar(Math.max(.42, initialEntry.data.radius * 1.35));
      } else {
        selectionRing.position.set(0, 0, 0);
        selectionRing.scale.setScalar(2.15);
      }
      Object.entries(orbitMaterials).forEach(([key, material]) => {
        material.opacity = key === selectedId ? .58 : .14;
        material.color.set(key === selectedId ? 0xb4caff : 0x7e91c2);
      });

      const clock = new THREE.Clock();
      const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const animate = () => {
        if (disposed) return;
        animationFrame = requestAnimationFrame(animate);
        const delta = Math.min(clock.getDelta(), .04);
        const elapsed = clock.elapsedTime;
        if (!reducedMotion) {
          Object.values(planetGroups).forEach(({ pivot, planet, data, phase }) => {
            pivot.rotation.y += delta * data.speed * .12;
            planet.rotation.y += delta * data.rotation;
            planet.rotation.x = Math.sin(elapsed * .06 + phase) * .018;
          });
          sun.rotation.y += delta * .035;
          sunHalo.material.rotation += delta * .012;
          starField.rotation.y += delta * .0008;
          brightStarField.rotation.y -= delta * .00035;
          brightStarField.material.opacity = .70 + Math.sin(elapsed * .7) * .045;
          nebulaGroup.rotation.z = Math.sin(elapsed * .018) * .012;
          asteroidBelt.rotation.y += delta * .006;
        }
        if (focusActive) {
          controls.target.lerp(desiredFocus, .045);
          if (controls.target.distanceTo(desiredFocus) < .03) focusActive = false;
        }
        controls.update();
        const selectedEntry = Object.values(planetGroups).find((entry) => entry.planet.userData.worldId === currentSelectedId);
        if (selectedEntry && selectionRing.visible) selectedEntry.planet.getWorldPosition(selectionRing.position);
        composerInstance.render();
      };

      animate();

      apiRef.current = {
        focus(id) {
          currentSelectedId = id;
          if (id === 'sun') desiredFocus.set(0, 0, 0);
          else {
            const entry = planetGroups[id];
            if (!entry) return;
            entry.planet.getWorldPosition(desiredFocus);
          }
          focusActive = true;
          selectionRing.visible = true;
          const entry = planetGroups[id];
          if (entry) {
            selectionRing.position.copy(desiredFocus);
            selectionRing.scale.setScalar(Math.max(.42, entry.data.radius * 1.35));
          } else {
            selectionRing.position.set(0, 0, 0);
            selectionRing.scale.setScalar(2.15);
          }
          Object.entries(orbitMaterials).forEach(([key, material]) => {
            material.opacity = key === id ? .58 : .14;
            material.color.set(key === id ? 0xb4caff : 0x7e91c2);
          });
        }
      };

      setWebglError(false);
    } catch (error) {
      console.error('Solar System WebGL initialisation failed:', error);
      setWebglError(true);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(animationFrame);
      observer?.disconnect();
      controlsInstance?.dispose?.();
      if (sceneInstance) {
        sceneInstance.traverse((object) => {
          object.geometry?.dispose?.();
          const materials = Array.isArray(object.material) ? object.material : object.material ? [object.material] : [];
          materials.forEach((material) => {
            Object.values(material).forEach((value) => {
              if (value && value.isTexture) value.dispose();
            });
            material.dispose?.();
          });
        });
      }
      if (renderer) {
        const canvas = renderer.domElement;
        canvas.remove();
        renderer.dispose();
      }
      composer?.renderTarget1?.dispose?.();
      composer?.renderTarget2?.dispose?.();
      apiRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!apiRef.current) return;
    if (!hasInitialisedSelection.current) {
      hasInitialisedSelection.current = true;
      return;
    }
    apiRef.current.focus(selectedId);
  }, [selectedId]);

  return (
    <div className="solar-3d-stage">
      <div className="solar-3d-topline">
        <span><i /> SOLAR SYSTEM / 3D OBSERVATORY</span>
        <span>LIVE RENDER · NASA/JPL DATA</span>
      </div>
      <div className="solar-3d-canvas-wrap" ref={mountRef} />
      <div className="solar-3d-bottomline">
        <span>DRAG TO ORBIT <b>·</b> SCROLL TO ZOOM <b>·</b> SELECT A WORLD</span>
        <span>ILLUSTRATIVE DISTANCES & SIZES</span>
      </div>
      {webglError && (
        <div className="solar-webgl-fallback">
          Your browser could not start the 3D renderer. Try enabling hardware acceleration in your browser settings.
        </div>
      )}
      <div className="solar-3d-compass">SOL <span>·</span> 01</div>
    </div>
  );
}
