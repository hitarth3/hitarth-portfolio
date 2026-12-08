import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const THEME_PALETTES = {
  light: {
    ribbonMain: 0x2a2f38,
    ribbonSoft: 0x8f96a3,
    ring: 0xc2bab0,
    orange: 0xff5a1f,
    coreShell: 0x1e232b,
    particles: 0x5b6170,
    ambient: 0xffffff,
    keyLight: 0xfff8f0,
    rimLight: 0xff5a1f
  },
  dark: {
    ribbonMain: 0xe2e5ec,
    ribbonSoft: 0x5c6473,
    ring: 0x353c48,
    orange: 0xff6b35,
    coreShell: 0xd8dce6,
    particles: 0x9aa2b1,
    ambient: 0xdbe3f0,
    keyLight: 0xffffff,
    rimLight: 0xff6b35
  }
};

function createHelixCurve(phase, radiusX, radiusY, pitchY, twists = 1.2) {
  const pts = [];
  const steps = 42;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = phase + t * Math.PI * 2 * twists;
    const x = Math.cos(angle) * radiusX * (0.72 + 0.28 * Math.sin(t * Math.PI));
    const z = Math.sin(angle) * radiusX * (0.72 + 0.28 * Math.sin(t * Math.PI));
    const y = (t - 0.5) * pitchY + Math.sin(angle * 2) * radiusY * 0.14;
    pts.push(new THREE.Vector3(x, y, z));
  }
  return new THREE.CatmullRomCurve3(pts, false);
}

export default function ScrollExperience3D({
  theme,
  activeStageIndex = 0,
  chapterProgress = 0,
  dragOffset = { x: 0, y: 0 },
  onReady
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const stateRef = useRef({ theme, activeStageIndex, chapterProgress, dragOffset });

  useEffect(() => {
    stateRef.current = { theme, activeStageIndex, chapterProgress, dragOffset };
  }, [theme, activeStageIndex, chapterProgress, dragOffset]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
      });
    } catch {
      onReady?.(false);
      return undefined;
    }

    const prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
    camera.position.set(0, 0.25, 7.6);
    camera.lookAt(0, 0, 0);

    let prevDark = stateRef.current.theme === 'dark';
    let pal = prevDark ? THEME_PALETTES.dark : THEME_PALETTES.light;

    // Clean studio 3-point lighting
    const hemi = new THREE.HemisphereLight(pal.ambient, 0x20242c, 1.35);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(pal.keyLight, 1.6);
    keyLight.position.set(4.5, 6, 6);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(pal.rimLight, 2.2, 16);
    rimLight.position.set(-3.2, -1.8, 4.2);
    scene.add(rimLight);

    const world = new THREE.Group();
    scene.add(world);

    // Central luminous core + subtle machined wireframe lattice
    const coreGroup = new THREE.Group();
    world.add(coreGroup);

    const coreInnerMat = new THREE.MeshStandardMaterial({
      color: pal.orange,
      emissive: pal.orange,
      emissiveIntensity: 0.42,
      roughness: 0.24,
      metalness: 0.15
    });
    const coreInner = new THREE.Mesh(new THREE.IcosahedronGeometry(0.46, 2), coreInnerMat);
    coreGroup.add(coreInner);

    const coreCageMat = new THREE.MeshBasicMaterial({
      color: pal.coreShell,
      wireframe: true,
      transparent: true,
      opacity: 0.28
    });
    const coreCage = new THREE.Mesh(new THREE.IcosahedronGeometry(0.76, 1), coreCageMat);
    coreGroup.add(coreCage);

    // Dual precision orbital rings
    const ringMatA = new THREE.MeshStandardMaterial({
      color: pal.ring,
      roughness: 0.35,
      metalness: 0.45,
      transparent: true,
      opacity: 0.85
    });
    const ringMatB = new THREE.MeshStandardMaterial({
      color: pal.orange,
      roughness: 0.3,
      metalness: 0.3,
      transparent: true,
      opacity: 0.85
    });

    const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.022, 14, 96), ringMatA);
    ringA.rotation.x = Math.PI * 0.34;
    ringA.rotation.y = 0.28;
    world.add(ringA);

    const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.92, 0.018, 14, 96), ringMatB);
    ringB.rotation.x = -Math.PI * 0.28;
    ringB.rotation.z = 0.42;
    world.add(ringB);

    // 3 continuous helical splines + flowing data pulse nodes
    const curveSpecs = [
      { phase: 0, radiusX: 1.55, radiusY: 0.65, pitchY: 2.55, isOrange: true },
      { phase: (Math.PI * 2) / 3, radiusX: 1.42, radiusY: 0.55, pitchY: 2.4, isOrange: false },
      { phase: (Math.PI * 4) / 3, radiusX: 1.62, radiusY: 0.6, pitchY: 2.5, isOrange: false }
    ];

    const ribbonEntries = curveSpecs.map((spec, idx) => {
      const curve = createHelixCurve(spec.phase, spec.radiusX, spec.radiusY, spec.pitchY, 1.15);
      const geom = new THREE.TubeGeometry(curve, 72, spec.isOrange ? 0.038 : 0.028, 12, false);
      const mat = new THREE.MeshStandardMaterial({
        color: spec.isOrange ? pal.orange : idx === 1 ? pal.ribbonMain : pal.ribbonSoft,
        roughness: 0.28,
        metalness: 0.35,
        transparent: true,
        opacity: spec.isOrange ? 0.94 : 0.72
      });
      const mesh = new THREE.Mesh(geom, mat);
      world.add(mesh);

      // 4 flowing pulse nodes along each curve
      const pulses = [];
      const pulseGeom = new THREE.SphereGeometry(spec.isOrange ? 0.072 : 0.052, 14, 14);
      const pulseMat = new THREE.MeshStandardMaterial({
        color: spec.isOrange ? pal.orange : pal.ribbonMain,
        emissive: spec.isOrange ? pal.orange : pal.ribbonSoft,
        emissiveIntensity: spec.isOrange ? 0.55 : 0.2,
        roughness: 0.2
      });
      for (let k = 0; k < 4; k++) {
        const node = new THREE.Mesh(pulseGeom, pulseMat);
        world.add(node);
        pulses.push({ node, offset: k / 4 });
      }

      return { spec, curve, mesh, mat, pulseMat, pulses };
    });

    // Subtle spatial micro-particles around assembly
    const particleCount = 68;
    const posArr = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const r = 2.0 + Math.random() * 1.45;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      posArr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      posArr[i * 3 + 1] = r * Math.cos(phi) * 0.85;
      posArr[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const ptsGeom = new THREE.BufferGeometry();
    ptsGeom.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    const ptsMat = new THREE.PointsMaterial({
      color: pal.particles,
      size: 0.036,
      transparent: true,
      opacity: 0.42
    });
    const points = new THREE.Points(ptsGeom, ptsMat);
    world.add(points);

    function resizeToContainer() {
      const rect = container.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Keep sculpture well framed inside both narrow portrait viewports and wide desktop frames
      camera.position.z = w < 380 ? 8.3 : w < 520 ? 7.9 : 7.3;
      camera.updateProjectionMatrix();
    }

    resizeToContainer();
    const ro = new ResizeObserver(resizeToContainer);
    ro.observe(container);
    onReady?.(true);

    // Stage target presets: [rotX, rotY, spreadScale, coreScale, ringSpread, pulseSpeed]
    const STAGE_PRESETS = [
      { rx: 0.16, ry: -0.35, sx: 1.08, sy: 0.86, sz: 1.08, core: 0.92, ringTilt: 0.34, speed: 0.11 }, // Frontend: wide balanced plane
      { rx: -0.18, ry: 0.72, sx: 1.02, sy: 1.12, sz: 1.02, core: 1.24, ringTilt: 0.68, speed: 0.17 }, // API & AI: vibrant core expansion
      { rx: 0.28, ry: 1.75, sx: 0.92, sy: 1.22, sz: 0.92, core: 1.04, ringTilt: 0.95, speed: 0.22 }, // Data & ETL: aligned fast pipeline stream
      { rx: -0.08, ry: 2.68, sx: 0.88, sy: 0.94, sz: 0.88, core: 1.08, ringTilt: 0.18, speed: 0.09 }  // DB & Sys: tight architectural lock
    ];

    let curRotX = 0.16;
    let curRotY = -0.35;
    let curScaleX = 1.08;
    let curScaleY = 0.86;
    let curCore = 0.92;
    let curRingTilt = 0.34;
    let flowPhase = 0;
    let lastNow = performance.now();
    let rafId = null;

    function tick(now) {
      const dt = Math.max(0, Math.min((now - lastNow) / 1000, 0.05));
      lastNow = now;
      const st = stateRef.current;

      const isDarkNow = st.theme === 'dark';
      if (isDarkNow !== prevDark) {
        prevDark = isDarkNow;
        pal = isDarkNow ? THEME_PALETTES.dark : THEME_PALETTES.light;
        hemi.color.setHex(pal.ambient);
        keyLight.color.setHex(pal.keyLight);
        rimLight.color.setHex(pal.rimLight);
        coreInnerMat.color.setHex(pal.orange);
        coreInnerMat.emissive.setHex(pal.orange);
        coreCageMat.color.setHex(pal.coreShell);
        ringMatA.color.setHex(pal.ring);
        ringMatB.color.setHex(pal.orange);
        ptsMat.color.setHex(pal.particles);
        ribbonEntries.forEach((entry, idx) => {
          const c = entry.spec.isOrange ? pal.orange : idx === 1 ? pal.ribbonMain : pal.ribbonSoft;
          entry.mat.color.setHex(c);
          entry.pulseMat.color.setHex(entry.spec.isOrange ? pal.orange : pal.ribbonMain);
          entry.pulseMat.emissive.setHex(entry.spec.isOrange ? pal.orange : pal.ribbonSoft);
        });
      }

      const stageIdx = Math.max(0, Math.min(3, st.activeStageIndex || 0));
      const target = STAGE_PRESETS[stageIdx];
      const dragX = st.dragOffset?.x || 0;
      const dragY = st.dragOffset?.y || 0;
      const scrollSpin = (st.chapterProgress || 0) * Math.PI * 0.95;

      const ease = prefersReducedMotion ? 1 : 0.085;
      curRotX += (target.rx + dragY * 1.15 - curRotX) * ease;
      curRotY += (target.ry + dragX * 1.65 + scrollSpin - curRotY) * ease;
      curScaleX += (target.sx - curScaleX) * ease;
      curScaleY += (target.sy - curScaleY) * ease;
      curCore += (target.core - curCore) * ease;
      curRingTilt += (target.ringTilt - curRingTilt) * ease;

      const ambientSpin = prefersReducedMotion ? 0 : now * 0.00022;
      world.rotation.x = curRotX;
      world.rotation.y = curRotY + ambientSpin;
      world.scale.set(curScaleX, curScaleY, curScaleX);

      // Core breathing & rotation
      const breath = prefersReducedMotion ? 0 : Math.sin(now * 0.002) * 0.04;
      coreGroup.scale.setScalar(curCore + breath);
      coreInner.rotation.y = prefersReducedMotion ? 0 : now * 0.0007;
      coreCage.rotation.y = prefersReducedMotion ? 0 : -now * 0.00045;
      coreCage.rotation.x = prefersReducedMotion ? 0 : now * 0.00025;

      ringA.rotation.x = Math.PI * 0.25 + curRingTilt;
      ringA.rotation.z = prefersReducedMotion ? 0 : now * 0.00018;
      ringB.rotation.x = -Math.PI * 0.22 - curRingTilt * 0.65;
      ringB.rotation.y = prefersReducedMotion ? 0 : -now * 0.00022;

      flowPhase = (flowPhase + dt * target.speed) % 1;
      ribbonEntries.forEach((entry, idx) => {
        const dir = idx % 2 === 0 ? 1 : -1;
        entry.pulses.forEach((p) => {
          const rawT = p.offset + flowPhase * dir;
          const u = ((rawT % 1) + 1) % 1;
          const pt = entry.curve.getPointAt(u);
          p.node.position.copy(pt);
        });
      });

      points.rotation.y = prefersReducedMotion ? 0 : -now * 0.00008;

      renderer.render(scene, camera);

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(tick);
      }
    }

    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.dispose();
    };
  }, [onReady]);

  return (
    <div ref={containerRef} className="journey-canvas-wrap">
      <canvas ref={canvasRef} className="journey-canvas" aria-hidden="true" />
    </div>
  );
}
