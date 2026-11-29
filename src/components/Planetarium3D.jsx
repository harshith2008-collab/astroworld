import { useEffect, useRef } from 'react';
import * as THREE from 'three';

// Stylised 3D interpretation of Orion. Depth is illustrative, not to scale.
const stars = [
  { name: 'Betelgeuse', x: -1.65, y: 1.25, z: -0.45, size: 0.16, color: 0xffc18e },
  { name: 'Bellatrix', x: 1.45, y: 1.18, z: 0.25, size: 0.12, color: 0xb8d8ff },
  { name: 'Meissa', x: -0.1, y: 2.05, z: -0.85, size: 0.085, color: 0xd7e7ff },
  { name: 'Alnitak', x: -0.5, y: -0.02, z: 0.7, size: 0.12, color: 0xaed3ff },
  { name: 'Alnilam', x: 0.05, y: -0.12, z: -0.15, size: 0.15, color: 0xd8e8ff },
  { name: 'Mintaka', x: 0.58, y: -0.18, z: 0.55, size: 0.11, color: 0xb8d8ff },
  { name: 'Saiph', x: -1.15, y: -1.55, z: 0.2, size: 0.12, color: 0xb9d7ff },
  { name: 'Rigel', x: 1.2, y: -1.48, z: -0.5, size: 0.17, color: 0x9ecbff }
];

const links = [
  [0, 2], [2, 1], [0, 3], [1, 5], [3, 4], [4, 5],
  [3, 6], [5, 7], [0, 6], [1, 7]
];

export default function Planetarium3D() {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0, 7.6);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    host.appendChild(renderer.domElement);

    const constellation = new THREE.Group();
    scene.add(constellation);

    // Fine connecting filaments give the star pattern a dimensional, sculptural look.
    const linePositions = [];
    links.forEach(([a, b]) => {
      linePositions.push(
        stars[a].x, stars[a].y, stars[a].z,
        stars[b].x, stars[b].y, stars[b].z
      );
    });
    const lineGeometry = new THREE.BufferGeometry();
    lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    const lines = new THREE.LineSegments(lineGeometry, new THREE.LineBasicMaterial({
      color: 0x8db9ff, transparent: true, opacity: 0.48, blending: THREE.AdditiveBlending
    }));
    constellation.add(lines);

    const starMeshes = [];
    stars.forEach((star, index) => {
      const core = new THREE.Mesh(
        new THREE.SphereGeometry(star.size, 24, 24),
        new THREE.MeshBasicMaterial({ color: star.color })
      );
      core.position.set(star.x, star.y, star.z);
      constellation.add(core);

      const glow = new THREE.Mesh(
        new THREE.SphereGeometry(star.size * 3.8, 24, 24),
        new THREE.ShaderMaterial({
          uniforms: { tint: { value: new THREE.Color(star.color) } },
          vertexShader: `varying vec3 vNormal; void main(){ vNormal=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
          fragmentShader: `uniform vec3 tint; varying vec3 vNormal; void main(){ float f=pow(1.0-abs(dot(normalize(vNormal),vec3(0.0,0.0,1.0))),2.0); gl_FragColor=vec4(tint, f*0.34); }`,
          transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
        })
      );
      glow.position.copy(core.position);
      constellation.add(glow);

      const halo = new THREE.Mesh(
        new THREE.SphereGeometry(star.size * 7, 16, 16),
        new THREE.MeshBasicMaterial({ color: star.color, transparent: true, opacity: 0.045, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      halo.position.copy(core.position);
      constellation.add(halo);
      starMeshes.push({ core, glow, halo, phase: index * 0.8 });
    });

    // A faint star cloud behind the named constellation.
    const dustCount = 1500;
    const dustPositions = new Float32Array(dustCount * 3);
    const dustColors = new Float32Array(dustCount * 3);
    const palette = [new THREE.Color(0x8eafff), new THREE.Color(0xb9a1ff), new THREE.Color(0xd9e7ff)];
    for (let i = 0; i < dustCount; i += 1) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 15;
      dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 9;
      dustPositions[i * 3 + 2] = -2 - Math.random() * 8;
      const c = palette[Math.floor(Math.random() * palette.length)];
      dustColors[i * 3] = c.r;
      dustColors[i * 3 + 1] = c.g;
      dustColors[i * 3 + 2] = c.b;
    }
    const dustGeometry = new THREE.BufferGeometry();
    dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    dustGeometry.setAttribute('color', new THREE.BufferAttribute(dustColors, 3));
    const dust = new THREE.Points(dustGeometry, new THREE.PointsMaterial({
      size: 0.025, vertexColors: true, transparent: true, opacity: 0.85,
      sizeAttenuation: true, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    scene.add(dust);

    // Subtle luminous nebula ribbons behind Orion.
    const nebula = new THREE.Group();
    scene.add(nebula);
    for (let i = 0; i < 5; i += 1) {
      const curvePoints = [];
      for (let j = 0; j <= 80; j += 1) {
        const t = j / 80;
        curvePoints.push(new THREE.Vector3(
          -3.8 + t * 7.6,
          Math.sin(t * Math.PI * 2 + i * 0.7) * (0.48 + i * 0.11) - 0.25,
          -1.8 - i * 0.24
        ));
      }
      const curve = new THREE.CatmullRomCurve3(curvePoints);
      const ribbon = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 80, 0.008 + i * 0.002, 4, false),
        new THREE.MeshBasicMaterial({
          color: i % 2 ? 0x9b79ef : 0x5c9fe8,
          transparent: true, opacity: 0.12 - i * 0.012,
          blending: THREE.AdditiveBlending
        })
      );
      nebula.add(ribbon);
    }

    // Delicate coordinate grid for a scientific instrument feel.
    const grid = new THREE.GridHelper(10, 22, 0x49608f, 0x293958);
    grid.position.y = -2.65;
    grid.position.z = -1.7;
    grid.material.transparent = true;
    grid.material.opacity = 0.13;
    scene.add(grid);

    const pointer = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    const onPointerMove = (event) => {
      const rect = host.getBoundingClientRect();
      target.x = ((event.clientX - rect.left) / rect.width - 0.5) * 0.42;
      target.y = ((event.clientY - rect.top) / rect.height - 0.5) * 0.28;
    };
    host.addEventListener('pointermove', onPointerMove);

    let frame = 0;
    const clock = new THREE.Clock();
    const render = () => {
      const elapsed = clock.getElapsedTime();
      pointer.x += (target.x - pointer.x) * 0.035;
      pointer.y += (target.y - pointer.y) * 0.035;
      if (!reducedMotion) {
        constellation.rotation.y = Math.sin(elapsed * 0.16) * 0.12 + pointer.x;
        constellation.rotation.x = Math.sin(elapsed * 0.13) * 0.055 + pointer.y;
        starMeshes.forEach((item) => {
          const pulse = 1 + Math.sin(elapsed * 1.5 + item.phase) * 0.12;
          item.glow.scale.setScalar(pulse);
          item.halo.scale.setScalar(0.96 + pulse * 0.08);
        });
        dust.rotation.y = elapsed * 0.006;
        nebula.rotation.z = Math.sin(elapsed * 0.08) * 0.025;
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
    <div className="planetarium-3d stellar-scene" ref={hostRef} aria-label="Interactive three-dimensional Orion constellation with glowing stars and connecting lines">
      <div className="planetarium-label"><span /> 3D STELLAR ATLAS</div>
      <div className="planetarium-coordinate">ORION / DEEP SPACE</div>
      <div className="stellar-nameplate">
        <span className="stellar-index">CONSTELLATION 01</span>
        <strong>ORION</strong>
        <span>THE HUNTER · STELLAR MAP</span>
      </div>
      <div className="planetarium-caption"><strong>Eight stars. One constellation.</strong><span>Move your cursor to view it from another angle</span></div>
    </div>
  );
}
