// Footer brand moment. A small Three.js "mirror": the logo's two capsules — solid lavender (you)
// and glass (the role you are reaching for). Lightweight by design: one scene,
// capped pixel ratio, renders only while visible, static for reduced motion.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const host = document.getElementById('orb');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch (e) { return false; }
}

if (host && hasWebGL()) {
  try { init(); } catch (e) { /* keep the CSS fallback */ }
}

function init() {
  const small = matchMedia('(max-width: 700px)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  camera.position.set(0, 0, 9);

  const geo = new THREE.CapsuleGeometry(0.56, 1.7, 16, 48);
  const solid = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({
    color: 0xA594FF, roughness: 0.32, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.25,
  }));
  const glass = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({
    color: 0xffffff, roughness: 0.08, metalness: 0, transmission: 1, thickness: 1.1, ior: 1.45,
    attenuationColor: new THREE.Color(0xB3A6FF), attenuationDistance: 0.9,
    iridescence: 0.4, iridescenceIOR: 1.3, envMapIntensity: 1.2,
  }));
  solid.position.set(-0.42, -0.08, -0.4);
  glass.position.set(0.42, 0.1, 0.55);

  const group = new THREE.Group();
  group.add(solid, glass);
  group.rotation.z = THREE.MathUtils.degToRad(-14);
  scene.add(group);

  const key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(3, 4, 5);
  scene.add(key, new THREE.AmbientLight(0xffffff, 0.35));

  // Size to the host element.
  const resize = () => {
    const s = host.clientWidth;
    if (!s) return;
    renderer.setSize(s, s, false);
    camera.aspect = 1;
    camera.updateProjectionMatrix();
    render();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  // Pointer parallax (eased in the loop, so it never jumps).
  const target = { x: 0, y: 0 };
  if (!reduce) {
    window.addEventListener('pointermove', (e) => {
      target.x = (e.clientX / window.innerWidth - 0.5) * 0.5;
      target.y = (e.clientY / window.innerHeight - 0.5) * 0.35;
    }, { passive: true });
  }

  let gap = 0.42;
  const clock = new THREE.Clock();
  let running = false;
  let raf = 0;

  function render() { renderer.render(scene, camera); }

  function loop() {
    const t = clock.getElapsedTime();
    group.rotation.y += ((target.x + Math.sin(t * 0.35) * 0.18) - group.rotation.y) * 0.05;
    group.rotation.x += ((target.y + Math.cos(t * 0.3) * 0.06) - group.rotation.x) * 0.05;
    group.position.y = Math.sin(t * 0.6) * 0.08;
    glass.rotation.y = Math.sin(t * 0.4) * 0.15;
    // Scroll: the glass capsule (the role) slides over the lavender one (you).
    const p = Math.min(1, Math.max(0, window.__mirrorProgress || 0));
    gap += ((0.42 - p * 0.36) - gap) * 0.08;
    glass.position.x = gap;
    glass.position.z = 0.55 + p * 0.25;
    render();
    raf = requestAnimationFrame(loop);
  }

  function play() { if (!running && !reduce) { running = true; clock.start(); loop(); } }
  function pause() { running = false; cancelAnimationFrame(raf); }

  // Only animate while the hero is on screen.
  const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? play() : pause()), { threshold: 0.01 });
  io.observe(host);

  resize();
  host.classList.add('is-3d');
}
