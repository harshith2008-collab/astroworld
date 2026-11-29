import { useEffect, useRef } from 'react';
import * as THREE from 'three';

// Cinematic, stylised Orion scene. The depth and lensing are artistic visualisations,
// not a scale-accurate reconstruction of the real constellation or a black hole.
const stars = [
  { name: 'Betelgeuse', x: -1.65, y: 1.25, z: -0.45, size: 0.17, color: 0xffc18e },
  { name: 'Bellatrix', x: 1.45, y: 1.18, z: 0.25, size: 0.13, color: 0xb8d8ff },
  { name: 'Meissa', x: -0.1, y: 2.05, z: -0.85, size: 0.09, color: 0xd7e7ff },
  { name: 'Alnitak', x: -0.5, y: -0.02, z: 0.7, size: 0.13, color: 0xaed3ff },
  { name: 'Alnilam', x: 0.05, y: -0.12, z: -0.15, size: 0.16, color: 0xd8e8ff },
  { name: 'Mintaka', x: 0.58, y: -0.18, z: 0.55, size: 0.12, color: 0xb8d8ff },
  { name: 'Saiph', x: -1.15, y: -1.55, z: 0.2, size: 0.13, color: 0xb9d7ff },
  { name: 'Rigel', x: 1.2, y: -1.48, z: -0.5, size: 0.18, color: 0x9ecbff }
];
const links = [[0,2],[2,1],[0,3],[1,5],[3,4],[4,5],[3,6],[5,7],[0,6],[1,7]];

function makeGlow(color, opacity = 0.8) {
  return new THREE.ShaderMaterial({
    uniforms: { glowColor: { value: new THREE.Color(color) }, intensity: { value: opacity } },
    vertexShader: `varying vec3 vNormal; varying vec3 vView; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.0); vNormal=normalize(normalMatrix*normal); vView=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 glowColor; uniform float intensity; varying vec3 vNormal; varying vec3 vView; void main(){ float rim=pow(1.0-max(dot(normalize(vNormal),normalize(vView)),0.0),2.1); gl_FragColor=vec4(glowColor, rim*intensity); }`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.FrontSide
  });
}

export default function Planetarium3D() {
  const hostRef = useRef(null);
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0, 8.1);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    host.appendChild(renderer.domElement);

    const universe = new THREE.Group();
    scene.add(universe);

    // A distant, dark gravitational well with a bright, tilted accretion structure.
    const well = new THREE.Group();
    well.position.set(0.1, -0.02, -2.0);
    universe.add(well);
    const voidSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.78, 64, 64),
      new THREE.MeshBasicMaterial({ color: 0x010207 })
    );
    well.add(voidSphere);
    const eventGlow = new THREE.Mesh(new THREE.SphereGeometry(0.92, 48, 48), makeGlow(0x617dff, 0.72));
    well.add(eventGlow);

    const disk = new THREE.Group();
    disk.rotation.set(1.12, -0.18, -0.2);
    well.add(disk);
    const diskMaterials = [
      new THREE.MeshBasicMaterial({ color: 0xffd6a0, transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }),
      new THREE.MeshBasicMaterial({ color: 0x76baff, transparent: true, opacity: 0.48, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }),
      new THREE.MeshBasicMaterial({ color: 0x9b78ff, transparent: true, opacity: 0.24, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })
    ];
    [1.03, 1.2, 1.42].forEach((radius, i) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, i === 0 ? 0.035 : 0.018, 8, 180), diskMaterials[i]);
      ring.rotation.x = Math.PI / 2;
      ring.scale.set(1.55, 0.42, 1);
      disk.add(ring);
    });
    // Fine luminous arcs suggest hot gas flowing around the dark centre.
    for (let i = 0; i < 8; i += 1) {
      const points = [];
      const start = -1.05 + i * 0.22;
      for (let j = 0; j <= 90; j += 1) {
        const a = start + j / 90 * (Math.PI * 1.48);
        const r = 1.0 + i * 0.045 + Math.sin(a * 3 + i) * 0.035;
        points.push(new THREE.Vector3(Math.cos(a) * r * 1.55, Math.sin(a) * r * 0.42, (i - 3.5) * 0.012));
      }
      const curve = new THREE.CatmullRomCurve3(points);
      const arc = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 90, 0.006 + (i % 3) * 0.002, 5, false),
        new THREE.MeshBasicMaterial({ color: i % 2 ? 0x83baff : 0xffd6ad, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending })
      );
      disk.add(arc);
    }

    // Atmospheric nebula clouds: layered transparent shader planes, all procedural.
    const nebula = new THREE.Group();
    nebula.position.z = -3.2;
    universe.add(nebula);
    const cloudShader = new THREE.ShaderMaterial({
      uniforms: { tint: { value: new THREE.Color(0x536bff) }, tintB: { value: new THREE.Color(0x9c5de5) }, phase: { value: 0 } },
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `uniform vec3 tint; uniform vec3 tintB; uniform float phase; varying vec2 vUv; void main(){ vec2 p=vUv-0.5; float n=sin(p.x*17.0+phase)*cos(p.y*13.0-phase*0.7); float cloud=exp(-dot(p*vec2(1.0,1.5),p*vec2(1.0,1.5))*5.0); cloud*=0.58+0.22*n+0.12*sin(p.x*28.0+p.y*11.0+phase); float edge=smoothstep(0.0,0.18,1.0-length(p)*1.55); vec3 c=mix(tint,tintB,smoothstep(-0.45,0.55,p.x+n*0.12)); gl_FragColor=vec4(c,cloud*edge*0.24); }`,
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    });
    const cloudA = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 5.4), cloudShader);
    cloudA.position.set(-0.35, 0.2, -0.3);
    nebula.add(cloudA);
    const cloudBMat = cloudShader.clone();
    cloudBMat.uniforms.tint.value.set(0x3f9ad9);
    cloudBMat.uniforms.tintB.value.set(0x8b68dc);
    const cloudB = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 4.6), cloudBMat);
    cloudB.position.set(0.8, -0.35, -0.18);
    cloudB.rotation.z = -0.48;
    nebula.add(cloudB);

    // A deep star field with varied size, colour and depth.
    const dustCount = 2600;
    const dustPositions = new Float32Array(dustCount * 3);
    const dustColors = new Float32Array(dustCount * 3);
    const dustSizes = new Float32Array(dustCount);
    const palette = [new THREE.Color(0x8eafff), new THREE.Color(0xb9a1ff), new THREE.Color(0xd9e7ff), new THREE.Color(0x83d7ed)];
    for (let i = 0; i < dustCount; i += 1) {
      dustPositions[i*3] = (Math.random() - 0.5) * 17;
      dustPositions[i*3+1] = (Math.random() - 0.5) * 10;
      dustPositions[i*3+2] = -4 - Math.random() * 13;
      const c = palette[Math.floor(Math.random() * palette.length)];
      dustColors[i*3] = c.r; dustColors[i*3+1] = c.g; dustColors[i*3+2] = c.b;
      dustSizes[i] = 0.55 + Math.random() * 1.8;
    }
    const dustGeometry = new THREE.BufferGeometry();
    dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    dustGeometry.setAttribute('color', new THREE.BufferAttribute(dustColors, 3));
    dustGeometry.setAttribute('aSize', new THREE.BufferAttribute(dustSizes, 1));
    const dust = new THREE.Points(dustGeometry, new THREE.PointsMaterial({
      size: 0.026, vertexColors: true, transparent: true, opacity: 0.9,
      sizeAttenuation: true, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    universe.add(dust);

    // Swirling particle stream around the gravitational well.
    const swirlCount = 1800;
    const swirlPositions = new Float32Array(swirlCount * 3);
    const swirlColors = new Float32Array(swirlCount * 3);
    const swirlPalette = [new THREE.Color(0x8ac7ff), new THREE.Color(0xffd2a0), new THREE.Color(0x9d83ff)];
    for (let i = 0; i < swirlCount; i += 1) {
      const t = Math.random();
      const angle = t * Math.PI * 12;
      const radius = 1.0 + t * 2.25 + (Math.random() - 0.5) * 0.28;
      swirlPositions[i*3] = Math.cos(angle) * radius * 1.35;
      swirlPositions[i*3+1] = Math.sin(angle) * radius * 0.37;
      swirlPositions[i*3+2] = (Math.random() - 0.5) * 0.34;
      const c = swirlPalette[Math.floor(Math.random() * swirlPalette.length)];
      swirlColors[i*3] = c.r; swirlColors[i*3+1] = c.g; swirlColors[i*3+2] = c.b;
    }
    const swirlGeometry = new THREE.BufferGeometry();
    swirlGeometry.setAttribute('position', new THREE.BufferAttribute(swirlPositions, 3));
    swirlGeometry.setAttribute('color', new THREE.BufferAttribute(swirlColors, 3));
    const swirl = new THREE.Points(swirlGeometry, new THREE.PointsMaterial({
      size: 0.018, vertexColors: true, transparent: true, opacity: 0.8,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    disk.add(swirl);

    // Orion stays in the foreground, with bright cores, layered coronae and star flares.
    const constellation = new THREE.Group();
    universe.add(constellation);
    const linePositions = [];
    links.forEach(([a,b]) => linePositions.push(stars[a].x,stars[a].y,stars[a].z,stars[b].x,stars[b].y,stars[b].z));
    const lineGeometry = new THREE.BufferGeometry();
    lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    constellation.add(new THREE.LineSegments(lineGeometry, new THREE.LineBasicMaterial({
      color: 0xa9caff, transparent: true, opacity: 0.68, blending: THREE.AdditiveBlending
    })));
    const starMeshes = [];
    stars.forEach((star, index) => {
      const anchor = new THREE.Group();
      anchor.position.set(star.x, star.y, star.z);
      constellation.add(anchor);
      const core = new THREE.Mesh(new THREE.SphereGeometry(star.size, 28, 28), new THREE.MeshBasicMaterial({ color: star.color }));
      anchor.add(core);
      const corona = new THREE.Mesh(new THREE.SphereGeometry(star.size * 2.5, 24, 24), makeGlow(star.color, 1.05));
      anchor.add(corona);
      const halo = new THREE.Mesh(new THREE.SphereGeometry(star.size * 5.2, 24, 24), new THREE.MeshBasicMaterial({
        color: star.color, transparent: true, opacity: 0.065, blending: THREE.AdditiveBlending, depthWrite: false
      }));
      anchor.add(halo);
      const flareMat = new THREE.MeshBasicMaterial({ color: star.color, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false });
      const flareH = new THREE.Mesh(new THREE.PlaneGeometry(star.size * 9, star.size * 0.24), flareMat);
      const flareV = new THREE.Mesh(new THREE.PlaneGeometry(star.size * 0.24, star.size * 9), flareMat.clone());
      anchor.add(flareH, flareV);
      starMeshes.push({ anchor, corona, halo, flareH, flareV, phase: index * 0.83 });
    });

    // Delicate guide rings add scale and depth without obscuring the constellation.
    const guide = new THREE.Group();
    guide.position.set(0, 0, -1.3);
    universe.add(guide);
    [2.65, 3.05].forEach((r, i) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.003, 4, 180), new THREE.MeshBasicMaterial({
        color: i ? 0x8b79d9 : 0x6d9fe8, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending
      }));
      ring.scale.y = 0.64;
      ring.rotation.z = i ? 0.42 : -0.28;
      guide.add(ring);
    });

    const pointer = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    const onPointerMove = (event) => {
      const rect = host.getBoundingClientRect();
      target.x = ((event.clientX - rect.left) / rect.width - 0.5) * 0.34;
      target.y = ((event.clientY - rect.top) / rect.height - 0.5) * 0.24;
    };
    host.addEventListener('pointermove', onPointerMove);
    let frame = 0;
    const clock = new THREE.Clock();
    const render = () => {
      const elapsed = clock.getElapsedTime();
      pointer.x += (target.x - pointer.x) * 0.035;
      pointer.y += (target.y - pointer.y) * 0.035;
      if (!reducedMotion) {
        constellation.rotation.y = Math.sin(elapsed * 0.13) * 0.075 + pointer.x;
        constellation.rotation.x = Math.sin(elapsed * 0.11) * 0.035 + pointer.y;
        starMeshes.forEach((item) => {
          const pulse = 1 + Math.sin(elapsed * 1.65 + item.phase) * 0.13;
          item.corona.scale.setScalar(pulse);
          item.halo.scale.setScalar(0.95 + pulse * 0.08);
          item.flareH.material.opacity = 0.22 + (pulse - 0.87) * 0.75;
          item.flareV.material.opacity = item.flareH.material.opacity;
        });
        well.rotation.y = Math.sin(elapsed * 0.09) * 0.12;
        disk.rotation.z = elapsed * 0.035;
        swirl.rotation.z = -elapsed * 0.055;
        nebula.rotation.z = Math.sin(elapsed * 0.055) * 0.035;
        cloudShader.uniforms.phase.value = elapsed * 0.12;
        cloudBMat.uniforms.phase.value = elapsed * 0.09 + 2.0;
        dust.rotation.y = elapsed * 0.004;
        guide.rotation.z = elapsed * 0.012;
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
      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
          else object.material.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div className="planetarium-3d stellar-scene" ref={hostRef} aria-label="Cinematic interactive Orion constellation with a glowing accretion disk, gravitational well, nebula clouds and luminous stars">
      <div className="planetarium-label"><span /> DEEP SPACE / LIVE RENDER</div>
      <div className="planetarium-coordinate">ORION · 3D STELLAR ATLAS</div>
      <div className="stellar-nameplate">
        <span className="stellar-index">CONSTELLATION 01</span>
        <strong>ORION</strong>
        <span>THE HUNTER · BEYOND THE EVENT HORIZON</span>
      </div>
      <div className="planetarium-caption"><strong>Eight stars. An infinite universe.</strong><span>Move your cursor to explore the depth of space</span></div>
    </div>
  );
}