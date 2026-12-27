import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createSweetMesh } from '../shop3d/sweetModels.js';
import { isWebGLAvailable } from '../utils/webgl.js';

/**
 * Upgraded studio-lit floating 3D sweets backdrop for Page One (Landing).
 * Uses RoomEnvironment IBL reflections so glossy gulab jamuns, metallic kaju
 * katli silver varq, golden jalebis, and yellow pedas catch realistic highlights.
 */
export function createHeroScene(canvas) {
  if (!canvas || !isWebGLAvailable()) {
    return { setActive: () => {}, dispose: () => {} };
  }

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.28;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();

  // Studio environment reflections — dramatically upgrades metallic, syrup & clearcoat look
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.85;

  const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 45);
  camera.position.set(0, 0.15, 8.6);

  // Warm key + soft fill + golden backlight rim
  const hemi = new THREE.HemisphereLight(0xfff1d4, 0x450b16, 0.9);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xffe7b3, 2.4);
  keyLight.position.set(4.5, 5.5, 6.5);
  scene.add(keyLight);

  const rimLeft = new THREE.PointLight(0xffb36c, 16, 26);
  rimLeft.position.set(-5.8, 2.4, 1.2);
  scene.add(rimLeft);

  const rimRight = new THREE.PointLight(0xf6c963, 18, 26);
  rimRight.position.set(5.8, -1.2, 1.8);
  scene.add(rimRight);

  // Floating 3D sweets with graceful orbital depth framing the center logo cleanly
  const floatingSpecs = [
    { type: 'peda', color: '#f4cd3a', accent: '#6d3f16', pos: [-4.55, 1.75, -0.4], scale: 3.4, speed: 0.62, tilt: 0.45 },
    { type: 'gulab-jamun', color: '#6b2a12', accent: '#b85a23', pos: [4.65, 1.65, -0.7], scale: 3.3, speed: 0.54, tilt: 0.35 },
    { type: 'kaju-katli', color: '#f4ecdb', accent: '#e2e5ea', pos: [-4.35, -1.6, 0.4], scale: 3.7, speed: 0.58, tilt: 0.52 },
    { type: 'jalebi', color: '#ef8116', accent: '#ffb22c', pos: [4.4, -1.55, 0.3], scale: 3.6, speed: 0.66, tilt: 0.42 },
    { type: 'laddu', color: '#eba61c', accent: '#ffd359', pos: [-2.85, 2.85, -2.5], scale: 2.75, speed: 0.48, tilt: 0.25 },
    { type: 'cake', color: '#e6f3fc', accent: '#1e78b4', pos: [3.05, 2.75, -2.6], scale: 2.2, speed: 0.44, tilt: 0.32 },
    { type: 'barfi', color: '#f2dfb8', accent: '#6ca44a', pos: [-3.05, -2.75, -1.9], scale: 2.7, speed: 0.5, tilt: 0.4 },
    { type: 'milk-cake', color: '#c47b3c', accent: '#6c3512', pos: [2.95, -2.7, -1.8], scale: 2.9, speed: 0.52, tilt: 0.38 },
  ];

  const floaters = floatingSpecs.map((spec, idx) => {
    const mesh = createSweetMesh(spec.type, spec.color, spec.accent);
    mesh.position.set(...spec.pos);
    mesh.scale.setScalar(spec.scale);
    mesh.rotation.set(spec.tilt, idx * 0.85, 0.14);
    scene.add(mesh);
    return {
      mesh,
      base: new THREE.Vector3(...spec.pos),
      speed: spec.speed,
      phase: idx * 0.95,
      tilt: spec.tilt,
    };
  });

  // Subtle decorative thin golden orbital rings far behind the sweets
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xf4d27d,
    transparent: true,
    opacity: 0.14,
  });
  const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.012, 8, 96), ringMat);
  orbitRing.rotation.x = Math.PI * 0.38;
  orbitRing.position.z = -3.4;
  scene.add(orbitRing);

  const orbitRing2 = new THREE.Mesh(new THREE.TorusGeometry(5.1, 0.008, 8, 96), ringMat);
  orbitRing2.rotation.x = -Math.PI * 0.32;
  orbitRing2.rotation.y = 0.35;
  orbitRing2.position.z = -3.9;
  scene.add(orbitRing2);

  // Soft golden dust sparkles
  const particleCount = 150;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 18;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 11;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1.5;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0xf8db8e,
    size: 0.065,
    transparent: true,
    opacity: 0.6,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  let active = true;
  let rafId = 0;
  let targetMouseX = 0;
  let targetMouseY = 0;
  let curMouseX = 0;
  let curMouseY = 0;
  const clock = new THREE.Clock();

  const onMouseMove = (e) => {
    targetMouseX = (e.clientX / window.innerWidth) * 2 - 1;
    targetMouseY = (e.clientY / window.innerHeight) * 2 - 1;
  };
  window.addEventListener('pointermove', onMouseMove, { passive: true });

  const onResize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  };
  window.addEventListener('resize', onResize);

  const loop = () => {
    if (!active) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.getElapsedTime();

    curMouseX += (targetMouseX - curMouseX) * Math.min(1, dt * 4);
    curMouseY += (targetMouseY - curMouseY) * Math.min(1, dt * 4);

    camera.position.x = curMouseX * 0.72;
    camera.position.y = 0.15 - curMouseY * 0.42;
    camera.lookAt(0, 0, -0.5);

    for (const f of floaters) {
      f.mesh.position.y = f.base.y + Math.sin(t * f.speed + f.phase) * 0.24;
      f.mesh.position.x = f.base.x + Math.cos(t * f.speed * 0.55 + f.phase) * 0.11;
      f.mesh.rotation.y = t * (0.34 + f.speed * 0.24) + f.phase;
      f.mesh.rotation.x = f.tilt + Math.sin(t * 0.5 + f.phase) * 0.2;
    }

    orbitRing.rotation.z = t * 0.08;
    orbitRing2.rotation.z = -t * 0.05;
    particles.rotation.y = t * 0.022;
    particles.rotation.x = Math.sin(t * 0.14) * 0.04;

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(loop);
  };

  loop();

  return {
    setActive(isOn) {
      if (active === isOn) return;
      active = isOn;
      if (active) {
        clock.start();
        loop();
      } else {
        cancelAnimationFrame(rafId);
      }
    },
    dispose() {
      active = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMouseMove);
      window.removeEventListener('resize', onResize);
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
