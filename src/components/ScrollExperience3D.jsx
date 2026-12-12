import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const THEME_PALETTES = {
  light: {
    basePlate: 0xdfd8c9,
    nodeBody: 0xfcfbf7,
    nodeMuted: 0xe6e1d4,
    edge: 0x3b414c,
    edgeActive: 0xff5a1f,
    conduit: 0xc2bab0,
    orange: 0xff5a1f,
    ambient: 0xffffff,
    keyLight: 0xfffaf2
  },
  dark: {
    basePlate: 0x161920,
    nodeBody: 0x222733,
    nodeMuted: 0x1b1f29,
    edge: 0x737b8c,
    edgeActive: 0xff6b35,
    conduit: 0x3a4150,
    orange: 0xff6b35,
    ambient: 0xdce3ef,
    keyLight: 0xffffff
  }
};

const NODE_POSITIONS = [
  new THREE.Vector3(-1.66, 0.12, 0.66),  // 01 UI
  new THREE.Vector3(-0.42, 0.28, -0.78), // 02 API & AI
  new THREE.Vector3(0.92, 0.14, -0.62),  // 03 DATA & ETL
  new THREE.Vector3(1.56, -0.08, 0.86)   // 04 DB & SYS
];

function addEdges(mesh, edgeColor, opacity = 0.48) {
  const geo = new THREE.EdgesGeometry(mesh.geometry, 25);
  const mat = new THREE.LineBasicMaterial({ color: edgeColor, transparent: true, opacity });
  const lines = new THREE.LineSegments(geo, mat);
  mesh.add(lines);
  return mat;
}

export default function ScrollExperience3D({
  theme,
  stages = [],
  activeStageIndex = 0,
  chapterProgress = 0,
  dragOffset = { x: 0, y: 0 },
  onSelectStage,
  onReady,
  ready
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const labelRefs = useRef([]);
  const redrawRef = useRef(null);
  const stateRef = useRef({ theme, activeStageIndex, chapterProgress, dragOffset });

  useEffect(() => {
    stateRef.current = { theme, activeStageIndex, chapterProgress, dragOffset };
    redrawRef.current?.();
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
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);

    let prevDark = stateRef.current.theme === 'dark';
    let pal = prevDark ? THEME_PALETTES.dark : THEME_PALETTES.light;

    // Clean studio lighting
    const hemi = new THREE.HemisphereLight(pal.ambient, 0x20242c, 1.35);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(pal.keyLight, 1.4);
    keyLight.position.set(4, 7, 5);
    scene.add(keyLight);

    const world = new THREE.Group();
    scene.add(world);

    // Subtle ground architectural grid plane to anchor spatial hierarchy
    const gridHelper = new THREE.GridHelper(5.4, 12, pal.conduit, pal.conduit);
    gridHelper.position.y = -0.36;
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = 0.25;
    world.add(gridHelper);

    const nodeEntries = [];

    // Shared material helper per node so active node cleanly illuminates without mutating neighbors
    function makeNodeMaterials() {
      return {
        bodyMat: new THREE.MeshStandardMaterial({ color: pal.nodeBody, roughness: 0.45, metalness: 0.1 }),
        mutedMat: new THREE.MeshStandardMaterial({ color: pal.nodeMuted, roughness: 0.55, metalness: 0.08 }),
        accentMat: new THREE.MeshStandardMaterial({
          color: pal.orange,
          emissive: pal.orange,
          emissiveIntensity: 0.22,
          roughness: 0.3
        }),
        edgeMats: []
      };
    }

    // ---------------------------------------------------------
    // NODE 01: FRONTEND UI (Viewport frame + header bar + cards)
    // ---------------------------------------------------------
    {
      const g = new THREE.Group();
      g.position.copy(NODE_POSITIONS[0]);
      const m = makeNodeMaterials();

      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.16, 0.72), m.bodyMat);
      m.edgeMats.push(addEdges(frame, pal.edge, 0.5));
      g.add(frame);

      const header = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.07, 0.12), m.accentMat);
      header.position.set(0, 0.11, -0.24);
      g.add(header);

      const cardLeft = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.08, 0.4), m.mutedMat);
      cardLeft.position.set(-0.22, 0.12, 0.08);
      m.edgeMats.push(addEdges(cardLeft, pal.edge, 0.35));
      g.add(cardLeft);

      const cardRight = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.08, 0.4), m.mutedMat);
      cardRight.position.set(0.22, 0.12, 0.08);
      m.edgeMats.push(addEdges(cardRight, pal.edge, 0.35));
      g.add(cardRight);

      world.add(g);
      nodeEntries.push({ group: g, mats: m, anchorOffset: new THREE.Vector3(0, 0.62, 0), basePos: NODE_POSITIONS[0].clone() });
    }

    // ---------------------------------------------------------
    // NODE 02: API & AI (Gateway plinth + rotating RAG core crystal)
    // ---------------------------------------------------------
    {
      const g = new THREE.Group();
      g.position.copy(NODE_POSITIONS[1]);
      const m = makeNodeMaterials();

      const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.2, 0.86), m.bodyMat);
      m.edgeMats.push(addEdges(plinth, pal.edge, 0.5));
      g.add(plinth);

      const aiCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), m.accentMat);
      aiCrystal.position.y = 0.42;
      m.edgeMats.push(addEdges(aiCrystal, pal.edge, 0.42));
      g.add(aiCrystal);

      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(0.34, 0.018, 10, 48),
        m.mutedMat
      );
      halo.position.y = 0.42;
      halo.rotation.x = Math.PI * 0.42;
      g.add(halo);

      world.add(g);
      nodeEntries.push({
        group: g,
        mats: m,
        aiCrystal,
        halo,
        anchorOffset: new THREE.Vector3(0, 0.85, 0),
        basePos: NODE_POSITIONS[1].clone()
      });
    }

    // ---------------------------------------------------------
    // NODE 03: DATA & ETL (Bronze -> Silver -> Gold ascending stages)
    // ---------------------------------------------------------
    {
      const g = new THREE.Group();
      g.position.copy(NODE_POSITIONS[2]);
      const m = makeNodeMaterials();

      const tray = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.1, 0.72), m.bodyMat);
      m.edgeMats.push(addEdges(tray, pal.edge, 0.48));
      g.add(tray);

      const heights = [0.24, 0.4, 0.58];
      heights.forEach((h, idx) => {
        const mat = idx === 2 ? m.accentMat : idx === 1 ? m.bodyMat : m.mutedMat;
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.24, h, 0.44), mat);
        bar.position.set((idx - 1) * 0.29, 0.05 + h / 2, 0);
        m.edgeMats.push(addEdges(bar, pal.edge, 0.4));
        g.add(bar);
      });

      world.add(g);
      nodeEntries.push({ group: g, mats: m, anchorOffset: new THREE.Vector3(0, 0.96, 0), basePos: NODE_POSITIONS[2].clone() });
    }

    // ---------------------------------------------------------
    // NODE 04: DB & SYSTEMS (Stacked relational cylinders + docker slab)
    // ---------------------------------------------------------
    {
      const g = new THREE.Group();
      g.position.copy(NODE_POSITIONS[3]);
      const m = makeNodeMaterials();

      const base = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.12, 0.84), m.bodyMat);
      m.edgeMats.push(addEdges(base, pal.edge, 0.48));
      g.add(base);

      [0.14, 0.3, 0.46].forEach((y, idx) => {
        const mat = idx === 2 ? m.accentMat : m.mutedMat;
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.11, 24), mat);
        cyl.position.y = y;
        m.edgeMats.push(addEdges(cyl, pal.edge, 0.36));
        g.add(cyl);
      });

      world.add(g);
      nodeEntries.push({ group: g, mats: m, anchorOffset: new THREE.Vector3(0.32, 0.68, 0.36), basePos: NODE_POSITIONS[3].clone() });
    }

    // ---------------------------------------------------------
    // 4 CAUSAL PIPELINE CONDUITS (0->1->2->3->0) + DATA PACKETS
    // ---------------------------------------------------------
    const conduitSpecs = [
      { from: 0, to: 1, archY: 0.48 },
      { from: 1, to: 2, archY: 0.52 },
      { from: 2, to: 3, archY: 0.46 },
      { from: 3, to: 0, archY: 0.24 }
    ];

    const packetGeom = new THREE.SphereGeometry(0.058, 12, 12);
    const conduits = conduitSpecs.map((spec) => {
      const start = NODE_POSITIONS[spec.from].clone();
      const end = NODE_POSITIONS[spec.to].clone();
      const mid = start.clone().lerp(end, 0.5);
      mid.y += spec.archY;
      const curve = new THREE.CatmullRomCurve3([start, mid, end]);
      const tubeGeom = new THREE.TubeGeometry(curve, 36, 0.02, 8, false);
      const tubeMat = new THREE.MeshBasicMaterial({
        color: pal.conduit,
        transparent: true,
        opacity: 0.35
      });
      const tube = new THREE.Mesh(tubeGeom, tubeMat);
      world.add(tube);

      const packetMat = new THREE.MeshBasicMaterial({
        color: pal.orange,
        transparent: true,
        opacity: 0.9
      });
      const packets = [0, 0.33, 0.66].map((offset) => {
        const mesh = new THREE.Mesh(packetGeom, packetMat);
        world.add(mesh);
        return { mesh, offset };
      });

      return { spec, curve, tubeMat, packetMat, packets };
    });

    function resizeToContainer() {
      const rect = container.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      redrawRef.current?.();
    }

    let flowT = 0;
    let curLookX = 0;
    let curLookZ = 0;
    let curRotY = 0;
    let curRotX = 0;
    let lastNow = performance.now();
    let rafId = null;
    let firstFrame = true;
    const projVec = new THREE.Vector3();

    function tick(now) {
      rafId = null;
      const dt = Math.max(0, Math.min((now - lastNow) / 1000, 0.05));
      lastNow = now;
      const st = stateRef.current;

      const isDarkNow = st.theme === 'dark';
      if (isDarkNow !== prevDark) {
        prevDark = isDarkNow;
        pal = isDarkNow ? THEME_PALETTES.dark : THEME_PALETTES.light;
        hemi.color.setHex(pal.ambient);
        keyLight.color.setHex(pal.keyLight);
        gridHelper.material.color.setHex(pal.conduit);
        nodeEntries.forEach((entry) => {
          entry.mats.bodyMat.color.setHex(pal.nodeBody);
          entry.mats.mutedMat.color.setHex(pal.nodeMuted);
          entry.mats.accentMat.color.setHex(pal.orange);
          entry.mats.accentMat.emissive.setHex(pal.orange);
        });
      }

      const activeIdx = Math.max(0, Math.min(3, st.activeStageIndex || 0));
      const aspect = camera.aspect || 1;
      const isCompact = aspect < 1.35;
      const camZ = isCompact ? 6.6 : 5.7;
      const camY = isCompact ? 3.5 : 3.05;

      const activePos = NODE_POSITIONS[activeIdx];
      const dragX = st.dragOffset?.x || 0;
      const dragY = st.dragOffset?.y || 0;
      const scrollRotation = prefersReducedMotion ? 0 : st.chapterProgress * 0.28;

      const ease = prefersReducedMotion ? 1 : 0.085;
      curLookX += (activePos.x * 0.24 - curLookX) * ease;
      curLookZ += (activePos.z * 0.2 - curLookZ) * ease;
      curRotY += (dragX * 0.85 + scrollRotation - curRotY) * ease;
      curRotX += (dragY * 0.45 - curRotX) * ease;

      world.rotation.y = curRotY;
      world.rotation.x = curRotX;

      camera.position.set(curLookX * 0.55, camY, camZ);
      camera.lookAt(curLookX, 0.16, curLookZ);

      // Update nodes: active node subtly elevates and glows, others stay calm & readable
      nodeEntries.forEach((entry, idx) => {
        const isActive = idx === activeIdx;
        const targetY = entry.basePos.y + (isActive ? 0.14 : 0);
        entry.group.position.y += (targetY - entry.group.position.y) * ease;

        entry.mats.accentMat.emissiveIntensity = isActive ? 0.48 : 0.12;
        entry.mats.edgeMats.forEach((em) => {
          em.color.setHex(isActive ? pal.edgeActive : pal.edge);
          em.opacity = isActive ? 0.92 : 0.36;
        });

        if (entry.aiCrystal && !prefersReducedMotion) {
          entry.aiCrystal.rotation.y = now * 0.0012;
          entry.halo.rotation.z = -now * 0.0008;
        }
      });

      // Animate packets along the active causal conduit (and calm trickle along full loop)
      if (!prefersReducedMotion) flowT = (flowT + dt * 0.48) % 1;
      conduits.forEach((c, idx) => {
        const isOutgoingActive = idx === activeIdx;
        c.tubeMat.color.setHex(isOutgoingActive ? pal.orange : pal.conduit);
        c.tubeMat.opacity = isOutgoingActive ? 0.88 : 0.28;
        c.packetMat.opacity = isOutgoingActive ? 1.0 : 0.35;

        const speedScale = isOutgoingActive ? 1.0 : 0.55;
        const radiusScale = isOutgoingActive ? 1.15 : 0.72;
        c.packets.forEach((p) => {
          const u = ((p.offset + flowT * speedScale) % 1 + 1) % 1;
          c.curve.getPointAt(u, p.mesh.position);
          p.mesh.scale.setScalar(radiusScale);
        });
      });

      renderer.render(scene, camera);
      world.updateMatrixWorld(true);

      // Project node anchor positions cleanly into DOM badge coordinates (clamped safe for 360px phones)
      nodeEntries.forEach((entry, idx) => {
        const el = labelRefs.current[idx];
        if (!el) return;
        projVec.copy(entry.group.position).add(entry.anchorOffset);
        world.localToWorld(projVec);
        projVec.project(camera);
        const xPct = Math.max(15, Math.min(85, (projVec.x * 0.5 + 0.5) * 100));
        const yPct = Math.max(12, Math.min(82, (-projVec.y * 0.5 + 0.5) * 100));
        el.style.left = `${xPct.toFixed(1)}%`;
        el.style.top = `${yPct.toFixed(1)}%`;
      });

      if (firstFrame) {
        firstFrame = false;
        onReady?.(true);
      }
      if (!prefersReducedMotion) scheduleFrame();
    }

    function scheduleFrame() {
      if (rafId === null) rafId = requestAnimationFrame(tick);
    }

    if (prefersReducedMotion) redrawRef.current = scheduleFrame;
    resizeToContainer();
    const ro = new ResizeObserver(resizeToContainer);
    ro.observe(container);
    scheduleFrame();

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      redrawRef.current = null;
      ro.disconnect();
      renderer.dispose();
    };
  }, [onReady]);

  return (
    <div ref={containerRef} className={`journey-canvas-wrap${ready ? ' is-ready' : ''}`} aria-busy={!ready}>
      <canvas ref={canvasRef} className="journey-canvas" aria-hidden="true" />
      <div className="journey-skeleton" aria-hidden="true" />
      <div className="node-overlay-layer">
        {stages.map((st, idx) => (
          <button
            key={st.id}
            ref={(el) => { labelRefs.current[idx] = el; }}
            type="button"
            className={`node-3d-badge${activeStageIndex === idx ? ' is-active' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onSelectStage?.(idx);
            }}
          >
            {st.shortLabel || st.step}
          </button>
        ))}
      </div>
    </div>
  );
}
