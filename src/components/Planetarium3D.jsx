import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function Planetarium3D() {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0, 6.8);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    host.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0x7894d8, 1.25));
    const keyLight = new THREE.PointLight(0xb9d8ff, 38, 30);
    keyLight.position.set(-3.5, 3.2, 5);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(0x8a62ff, 22, 20);
    rimLight.position.set(3, -2, -2);
    scene.add(rimLight);

    const planetGroup = new THREE.Group();
    planetGroup.position.set(0.12, 0.02, 0);
    scene.add(planetGroup);

    const planetMaterial = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPosition;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vPosition = mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        varying vec3 vPosition;
        varying vec2 vUv;
        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
        }
        float noise(vec2 p) {
          vec2 i = floor(p), f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                     mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
        }
        void main() {
          vec2 uv = vUv;
          float n = noise(uv * 7.0) * 0.55 + noise(uv * 15.0) * 0.28 + noise(uv * 31.0) * 0.17;
          float bands = sin(uv.y * 34.0 + noise(uv * 9.0) * 3.0) * 0.035;
          float land = smoothstep(0.49, 0.57, n + bands);
          vec3 ocean = mix(vec3(0.012, 0.055, 0.16), vec3(0.035, 0.24, 0.42), noise(uv * 11.0));
          vec3 ground = mix(vec3(0.10, 0.28, 0.29), vec3(0.45, 0.55, 0.43), noise(uv * 18.0));
          vec3 base = mix(ocean, ground, land);
          float cloud = smoothstep(0.72, 0.86, noise(uv * 43.0 + vec2(0.0, 0.08)));
          base = mix(base, vec3(0.72, 0.82, 0.91), cloud * 0.27);
          vec3 normal = normalize(vNormal);
          vec3 lightDir = normalize(vec3(-0.55, 0.65, 0.8));
          float diffuse = max(dot(normal, lightDir), 0.0);
          float night = 0.16 + diffuse * 0.95;
          float rim = pow(1.0 - max(dot(normal, normalize(-vPosition)), 0.0), 2.4);
          vec3 color = base * night + vec3(0.10, 0.28, 0.62) * rim * 0.8;
          gl_FragColor = vec4(color, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `
    });

    const planet = new THREE.Mesh(new THREE.SphereGeometry(1.28, 96, 96), planetMaterial);
    planetGroup.add(planet);

    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.34, 64, 64),
      new THREE.ShaderMaterial({
        vertexShader: `varying vec3 vNormal; varying vec3 vView; void main(){ vNormal=normalize(normalMatrix*normal); vec4 p=modelViewMatrix*vec4(position,1.0); vView=normalize(-p.xyz); gl_Position=projectionMatrix*p; }`,
        fragmentShader: `varying vec3 vNormal; varying vec3 vView; void main(){ float rim=pow(1.0-max(dot(normalize(vNormal),normalize(vView)),0.0),2.1); gl_FragColor=vec4(0.22,0.55,1.0,rim*0.48); }`,
        transparent: true, blending: THREE.AdditiveBlending, side: THREE.BackSide, depthWrite: false
      })
    );
    planetGroup.add(atmosphere);

    const makeOrbit = (radius, tilt, color, opacity) => {
      const points = [];
      for (let i = 0; i <= 180; i += 1) {
        const a = (i / 180) * Math.PI * 2;
        points.push(new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius * 0.38, 0));
      }
      const curve = new THREE.CatmullRomCurve3(points);
      const orbit = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 180, 0.006, 5, false),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity })
      );
      orbit.rotation.z = tilt;
      orbit.rotation.x = -0.24;
      planetGroup.add(orbit);
      return orbit;
    };

    makeOrbit(1.85, -0.24, 0x8cbaff, 0.44);
    makeOrbit(2.25, 0.34, 0x9d83ff, 0.27);
    makeOrbit(2.62, -0.5, 0x78c9e8, 0.18);

    const satellites = [
      { radius: 1.85, speed: 0.42, size: 0.105, color: 0xd8e9ff, phase: 0.2, tilt: -0.24 },
      { radius: 2.25, speed: -0.27, size: 0.15, color: 0xa995ff, phase: 2.2, tilt: 0.34 },
      { radius: 2.62, speed: 0.18, size: 0.075, color: 0x80d8ed, phase: 4.1, tilt: -0.5 }
    ];
    const satelliteMeshes = satellites.map((item) => {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(item.size, 24, 24),
        new THREE.MeshStandardMaterial({ color: item.color, emissive: item.color, emissiveIntensity: 0.42, roughness: 0.38 })
      );
      planetGroup.add(mesh);
      return mesh;
    });

    const starCount = 1100;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i += 1) {
      const radius = 4 + Math.random() * 13;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      starPositions[i * 3 + 2] = radius * Math.cos(phi) - 2;
    }
    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({
      color: 0xc9dcff, size: 0.018, transparent: true, opacity: 0.78, sizeAttenuation: true
    }));
    scene.add(stars);

    const pointer = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    const onPointerMove = (event) => {
      const rect = host.getBoundingClientRect();
      target.x = ((event.clientX - rect.left) / rect.width - 0.5) * 0.55;
      target.y = ((event.clientY - rect.top) / rect.height - 0.5) * 0.35;
    };
    host.addEventListener('pointermove', onPointerMove);

    let frame = 0;
    const clock = new THREE.Clock();
    const render = () => {
      const elapsed = clock.getElapsedTime();
      pointer.x += (target.x - pointer.x) * 0.035;
      pointer.y += (target.y - pointer.y) * 0.035;
      if (!reducedMotion) {
        planet.rotation.y = elapsed * 0.11;
        planet.rotation.x = Math.sin(elapsed * 0.12) * 0.035;
        satelliteMeshes.forEach((mesh, index) => {
          const item = satellites[index];
          const angle = elapsed * item.speed + item.phase;
          mesh.position.set(
            Math.cos(angle) * item.radius,
            Math.sin(angle) * item.radius * 0.38,
            Math.sin(angle) * 0.18
          );
          mesh.position.applyAxisAngle(new THREE.Vector3(0, 0, 1), item.tilt);
        });
        stars.rotation.y = elapsed * 0.003;
      }
      planetGroup.rotation.y = pointer.x;
      planetGroup.rotation.x = pointer.y;
      planetMaterial.uniforms.uTime.value = elapsed;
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
      planet.geometry.dispose();
      planetMaterial.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
      scene.traverse((object) => {
        if (object.geometry && object !== planet) object.geometry.dispose();
        if (object.material && object !== planet) {
          if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
          else object.material.dispose();
        }
      });
    };
  }, []);

  return (
    <div className="planetarium-3d" ref={hostRef} aria-label="Interactive three-dimensional planet with orbiting moons">
      <div className="planetarium-label planetarium-label-top"><span /> LIVE 3D CELESTIAL MODEL</div>
      <div className="planetarium-coordinate">EARTH / ORBITAL VIEW</div>
      <div className="planetarium-caption"><strong>A world in motion.</strong><span>Move your cursor to explore the scene</span></div>
    </div>
  );
}
