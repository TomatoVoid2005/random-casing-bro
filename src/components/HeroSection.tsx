import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ASSET_IDS, SITE_CONFIG } from '../config/siteConfig';
import { clamp01, detectWebGLSupport, lerp, scrollToTarget, smoothstep, useReducedMotion } from '../utils/scroll';
import './HeroSection.css';

interface HeroSectionProps {
  onOpenAudit: () => void;
  onStartTour: () => void;
}

const MICRO_ROWS = 48;
const MICRO_SIZE = 2048;

interface MicroLayout {
  texture: THREE.CanvasTexture;
  rows: Array<Array<{ x0: number; x1: number; text: string }>>;
}

function buildMicroTexture(queries: string[]): MicroLayout {
  const canvas = document.createElement('canvas');
  canvas.width = MICRO_SIZE;
  canvas.height = MICRO_SIZE;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, MICRO_SIZE, MICRO_SIZE);
  const pitch = MICRO_SIZE / MICRO_ROWS;
  ctx.font = `500 26px "Geist Mono", ui-monospace, monospace`;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  const sep = ' · ';
  const sepW = ctx.measureText(sep).width;

  const layout: Array<Array<{ x0: number; x1: number; text: string }>> = [];

  for (let r = 0; r < MICRO_ROWS; r++) {
    const items: Array<{ text: string; w: number }> = [];
    let totalW = 0;
    let idx = (r * 7) % queries.length;
    while (items.length < 40) {
      const q = queries[idx % queries.length];
      idx++;
      const w = ctx.measureText(q).width;
      if (items.length > 0 && totalW + w + sepW * (items.length + 1) > MICRO_SIZE) {
        break;
      }
      items.push({ text: q, w });
      totalW += w;
    }

    const gap = (MICRO_SIZE - totalW) / Math.max(1, items.length);
    const offset = (r * 137) % 420;
    const y = r * pitch + pitch / 2;
    const rowEntries: Array<{ x0: number; x1: number; text: string }> = [];

    let cursor = gap / 2;
    for (const item of items) {
      const x = ((cursor + offset) % MICRO_SIZE + MICRO_SIZE) % MICRO_SIZE;
      ctx.fillText(item.text, x, y);
      if (x + item.w > MICRO_SIZE) {
        ctx.fillText(item.text, x - MICRO_SIZE, y);
      }
      const dotX = ((x + item.w + gap / 2 - sepW / 2) % MICRO_SIZE + MICRO_SIZE) % MICRO_SIZE;
      ctx.fillText(sep, dotX, y);
      rowEntries.push({ x0: x - gap / 2, x1: x + item.w + gap / 2, text: item.text });
      cursor += item.w + gap;
    }
    layout.push(rowEntries);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.needsUpdate = true;

  return { texture, rows: layout };
}

function buildHeadlineTexture(text: string): {
  texture: THREE.CanvasTexture;
  width: number;
  height: number;
  textWidth: number;
} {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  const fontSize = 440;
  const font = `760 ${fontSize}px "Mona Sans", system-ui, sans-serif`;
  ctx.font = font;
  const metrics = ctx.measureText(text);
  const w = 2048;
  const scale = Math.min(1, (w - 80) / Math.max(1, metrics.width));
  const h = Math.ceil(fontSize * 1.12 * scale);
  canvas.width = w;
  canvas.height = h;

  ctx.save();
  ctx.scale(scale, scale);
  ctx.font = font;
  ctx.fillStyle = '#ffffff';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.fillText(text, w / (2 * scale), h / (2 * scale) + fontSize * 0.03);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return { texture, width: w, height: h, textWidth: metrics.width * scale };
}

function queryAtMicroUV(layout: MicroLayout, u: number, v: number): string {
  const rowIdx = Math.max(0, Math.min(MICRO_ROWS - 1, Math.floor((1 - (v - Math.floor(v))) * MICRO_ROWS)));
  const row = layout.rows[rowIdx];
  if (!row || !row.length) return SITE_CONFIG.hero.queries[0];
  const px = ((u - Math.floor(u)) * MICRO_SIZE + MICRO_SIZE) % MICRO_SIZE;
  for (const entry of row) {
    if (
      (px >= entry.x0 && px <= entry.x1) ||
      (px + MICRO_SIZE >= entry.x0 && px + MICRO_SIZE <= entry.x1) ||
      (px - MICRO_SIZE >= entry.x0 && px - MICRO_SIZE <= entry.x1)
    ) {
      return entry.text;
    }
  }
  return row[0].text;
}

const BACKDROP_VERT = `
  varying vec2 vWorld;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xy;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

const BACKDROP_FRAG = `
  uniform vec2 uLensW;
  uniform float uRW;
  uniform float uZoom;
  uniform float uCell;
  uniform vec3 uGrid;
  uniform vec3 uPool;
  uniform vec2 uPoolSize;
  varying vec2 vWorld;

  void main() {
    vec2 p = vWorld;
    float d = length(p - uLensW);
    float inside = 1.0 - smoothstep(0.95 * uRW, uRW, d);
    vec2 zp = mix(p, uLensW + (p - uLensW) / uZoom, inside);
    vec2 g = zp / uCell;
    vec2 a = abs(fract(g - 0.5) - 0.5) / max(fwidth(g), vec2(0.001));
    float line = 1.0 - min(min(a.x, a.y) / 1.25, 1.0);
    vec2 q = (p - vec2(0.0, uPoolSize.y * 0.4)) / uPoolSize;
    float pool = 1.0 - smoothstep(0.0, 1.0, length(q));
    vec3 col = uPool * pool * 0.85 + uGrid * line * 0.055;
    gl_FragColor = vec4(col, 1.0);
  }
`;

const HEADLINE_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const HEADLINE_FRAG = `
  uniform sampler2D uHeadline;
  uniform sampler2D uMicro;
  uniform vec2 uLens;
  uniform float uR;
  uniform float uZoom;
  uniform float uAspect;
  uniform vec2 uMicroScale;
  uniform vec3 uFg;
  uniform vec3 uYou;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    float d = length((vUv - uLens) * vec2(uAspect, 1.0));
    float inside = 1.0 - smoothstep(0.94 * uR, uR, d);
    vec2 radial = (vUv - uLens);
    // Subtle barrel lens refraction toward rim
    float rimCurve = 1.0 + 0.14 * smoothstep(0.35 * uR, uR, d);
    vec2 zuv = mix(vUv, uLens + radial / (uZoom * rimCurve), inside);
    float letter = texture2D(uHeadline, zuv).a;
    if (letter * uOpacity < 0.005) discard;

    vec2 muv = zuv * uMicroScale;
    float micro = texture2D(uMicro, muv).a;
    float row = floor(fract(muv.y) * ${MICRO_ROWS}.0);
    float hitRow = floor(fract((uLens * uMicroScale).y) * ${MICRO_ROWS}.0);
    vec3 ink = mix(uFg, uYou, step(abs(row - hitRow), 0.55));

    vec3 outside = uFg * (1.0 - 0.03 * micro);
    vec3 under = uFg * 0.13 + ink * micro * 0.96;

    // Chromatic rim highlight at the edge of the glass sphere
    float rim = smoothstep(0.76 * uR, 0.97 * uR, d) * inside;
    vec3 col = mix(outside, under, inside) + vec3(0.18, 0.24, 0.36) * rim * 0.45;
    gl_FragColor = vec4(col, letter * uOpacity);
  }
`;

function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#050507');

  const addPanel = (color: string, intensity: number, pos: [number, number, number], scale: [number, number, number], rotY = 0, rotX = 0) => {
    const geo = new THREE.PlaneGeometry(1, 1);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.scale.set(...scale);
    mesh.rotation.set(rotX, rotY, 0);
    envScene.add(mesh);
  };

  addPanel('#ffffff', 3.4, [-5.5, 0.4, 3.2], [0.45, 9, 1], Math.PI / 2.2);
  addPanel('#e6eeff', 2.4, [5.5, 0.6, 3.0], [0.35, 9, 1], -Math.PI / 2.2);
  addPanel('#ffffff', 1.8, [0, 5.2, 2.2], [9, 0.35, 1], 0, Math.PI / 2.2);
  addPanel('#ffe8a0', 1.1, [-2, -4.5, 3.0], [5, 0.25, 1], 0, -Math.PI / 2.4);

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return rt.texture;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenAudit, onStartTour }) => {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const readingRef = useRef<HTMLDivElement>(null);
  const readingTextRef = useRef<HTMLSpanElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);

  const [webglReady, setWebglReady] = useState(false);
  const [use3D, setUse3D] = useState(false);
  const [fallbackQuery, setFallbackQuery] = useState(SITE_CONFIG.hero.queries[15]);

  useEffect(() => {
    const narrow = window.innerWidth < 768;
    const supported = !reduced && !narrow && detectWebGLSupport();
    setUse3D(supported);
  }, [reduced]);

  // Rotate query preview in 2D fallback / mobile mode
  useEffect(() => {
    if (use3D || reduced) return;
    let i = 15;
    const id = window.setInterval(() => {
      i = (i + 1) % SITE_CONFIG.hero.queries.length;
      setFallbackQuery(SITE_CONFIG.hero.queries[i]);
    }, 3200);
    return () => window.clearInterval(id);
  }, [use3D, reduced]);

  useEffect(() => {
    if (!use3D) return;
    const host = canvasHostRef.current;
    const section = sectionRef.current;
    if (!host || !section) return;

    let disposed = false;
    let rafId = 0;
    let renderer: THREE.WebGLRenderer | null = null;
    let envTexture: THREE.Texture | null = null;
    let microLayout: MicroLayout | null = null;
    let headlineTextures: ReturnType<typeof buildHeadlineTexture>[] = [];
    let backdropMat: THREE.ShaderMaterial | null = null;
    let headlineMats: THREE.ShaderMaterial[] = [];

    const start = async () => {
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((res) => window.setTimeout(res, 600)),
        ]);
      } catch {
        // continue with fallback fonts
      }
      if (disposed) return;

      const width = host.clientWidth || window.innerWidth;
      const height = host.clientHeight || window.innerHeight;

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      host.innerHTML = '';
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(SITE_CONFIG.colors.void);

      const camera = new THREE.PerspectiveCamera(30, width / Math.max(1, height), 0.1, 100);
      camera.position.set(0, 0, 13);

      envTexture = createStudioEnvironment(renderer);
      scene.environment = envTexture;

      microLayout = buildMicroTexture(SITE_CONFIG.hero.queries);
      headlineTextures = SITE_CONFIG.hero.lines.map((line) => buildHeadlineTexture(line));

      const fgColor = new THREE.Color(SITE_CONFIG.colors.porcelain);
      const youColor = new THREE.Color(SITE_CONFIG.colors.you);
      const gridColor = new THREE.Color(SITE_CONFIG.colors.porcelain);
      const poolColor = new THREE.Color(SITE_CONFIG.colors.pool);

      const viewHeightAtZ = (z: number) =>
        2 * (camera.position.z - z) * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));

      const backdropZ = -1.6;
      const planeZ = -1.5;

      backdropMat = new THREE.ShaderMaterial({
        vertexShader: BACKDROP_VERT,
        fragmentShader: BACKDROP_FRAG,
        depthWrite: false,
        uniforms: {
          uLensW: { value: new THREE.Vector2(-1, 0) },
          uRW: { value: 1.5 },
          uZoom: { value: 2.8 },
          uCell: { value: 0.45 },
          uGrid: { value: gridColor },
          uPool: { value: poolColor },
          uPoolSize: { value: new THREE.Vector2(4, 3) },
        },
      });

      const backdropMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), backdropMat);
      backdropMesh.position.set(0, 0, backdropZ);
      scene.add(backdropMesh);

      headlineMats = headlineTextures.map(
        (ht) =>
          new THREE.ShaderMaterial({
            vertexShader: HEADLINE_VERT,
            fragmentShader: HEADLINE_FRAG,
            transparent: true,
            depthWrite: false,
            uniforms: {
              uHeadline: { value: ht.texture },
              uMicro: { value: microLayout!.texture },
              uLens: { value: new THREE.Vector2(0.5, 0.5) },
              uR: { value: 0.3 },
              uZoom: { value: 2.8 },
              uAspect: { value: 2 },
              uMicroScale: { value: new THREE.Vector2(2, 1) },
              uFg: { value: fgColor },
              uYou: { value: youColor },
              uOpacity: { value: 1 },
            },
          })
      );

      const headlineMeshes = headlineMats.map((mat) => {
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
        mesh.position.set(0, 0, planeZ);
        scene.add(mesh);
        return mesh;
      });

      // Glass sphere + metallic bezel (hero-glass-sphere)
      const sphereGroup = new THREE.Group();
      const glassGeo = new THREE.SphereGeometry(1, 72, 72);
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#ffffff'),
        transmission: 0.96,
        opacity: 1,
        transparent: true,
        roughness: 0.03,
        metalness: 0,
        ior: 1.42,
        thickness: 0.45,
        specularIntensity: 1,
        clearcoat: 1,
        clearcoatRoughness: 0.04,
        envMapIntensity: 1.35,
      });
      const glassMesh = new THREE.Mesh(glassGeo, glassMat);
      sphereGroup.add(glassMesh);

      // Subtle inner dark rim ring & outer metallic bezel
      const bezelGeo = new THREE.TorusGeometry(1.01, 0.026, 28, 128);
      const bezelMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#d8d9de'),
        metalness: 0.92,
        roughness: 0.14,
        envMapIntensity: 2.2,
      });
      const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
      sphereGroup.add(bezelMesh);

      const innerRimGeo = new THREE.TorusGeometry(0.975, 0.008, 16, 128);
      const innerRimMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color('#8ab4ff'),
        transparent: true,
        opacity: 0.25,
      });
      const innerRimMesh = new THREE.Mesh(innerRimGeo, innerRimMat);
      sphereGroup.add(innerRimMesh);

      sphereGroup.position.set(-1.3, 0.12, 0);
      scene.add(sphereGroup);

      const layoutState = {
        w: width,
        h: height,
        sphereR: 1.2,
        lineYs: [0.6, -0.6],
        lineWs: [6, 6],
        lineHs: [1.5, 1.5],
        microScales: [new THREE.Vector2(1.4, 0.35), new THREE.Vector2(1.4, 0.35)],
        blockW: 6,
        blockH: 3,
      };

      const recomputeLayout = (w: number, h: number) => {
        layoutState.w = w;
        layoutState.h = h;
        camera.aspect = w / Math.max(1, h);
        camera.updateProjectionMatrix();

        const vh0 = viewHeightAtZ(0);
        const vw0 = vh0 * camera.aspect;
        const vhPlane = viewHeightAtZ(planeZ);
        const vwPlane = vhPlane * camera.aspect;
        const vhBack = viewHeightAtZ(backdropZ);
        const vwBack = vhBack * camera.aspect;

        backdropMesh.scale.set(vwBack * 1.4, vhBack * 1.4, 1);
        backdropMat!.uniforms.uCell.value = vhBack / 17;
        backdropMat!.uniforms.uPoolSize.value.set(vwBack * 0.38, vhBack * 0.55);

        const maxLineW = vwPlane * 0.72;
        const targetH = Math.min(vhPlane * 0.23, maxLineW * 0.24);
        const stepY = targetH * 0.86;
        const centerY = vhPlane * 0.075;

        headlineTextures.forEach((ht, idx) => {
          const aspect = ht.width / ht.height;
          const planeH = targetH * 1.1;
          const planeW = planeH * aspect;
          const y = centerY + (idx === 0 ? stepY * 0.52 : -stepY * 0.52);

          headlineMeshes[idx].position.set(0, y, planeZ);
          headlineMeshes[idx].scale.set(planeW, planeH, 1);

          layoutState.lineYs[idx] = y;
          layoutState.lineWs[idx] = planeW;
          layoutState.lineHs[idx] = planeH;
          layoutState.microScales[idx].set(planeW / 2.9, planeH / 2.9);

          headlineMats[idx].uniforms.uAspect.value = planeW / planeH;
          headlineMats[idx].uniforms.uMicroScale.value.copy(layoutState.microScales[idx]);
        });

        layoutState.blockW = Math.min(vw0 * 0.65, 6.2);
        layoutState.blockH = Math.min(vh0 * 0.42, 2.8);
        layoutState.sphereR = 0.205 * Math.min(vw0, vh0);
      };

      recomputeLayout(width, height);

      const pointer = { x: -0.24, y: 0.06, active: false, lastMove: -1e9, pulse: 0 };
      let cleanupListeners = () => {};

      const onPointerMove = (e: PointerEvent) => {
        const rect = host.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        pointer.y = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
        pointer.active = true;
        pointer.lastMove = performance.now() / 1000;
        if (hintRef.current) {
          hintRef.current.style.opacity = '0';
        }
      };

      const onPointerDown = (e: PointerEvent) => {
        if ((e.target as HTMLElement)?.closest('a, button')) return;
        pointer.pulse = 1;
      };

      const onResize = () => {
        if (!host || !renderer) return;
        const w = host.clientWidth || window.innerWidth;
        const h = host.clientHeight || window.innerHeight;
        renderer.setSize(w, h);
        recomputeLayout(w, h);
      };

      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerdown', onPointerDown, { passive: true });
      window.addEventListener('resize', onResize);
      cleanupListeners = () => {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('resize', onResize);
      };

      const clock = new THREE.Clock();
      let lastQuery = SITE_CONFIG.hero.queries[15];
      let currentSide: 'ne' | 'se' | 'nw' | 'sw' = 'se';
      const tmpV = new THREE.Vector3();
      const tmpEdge = new THREE.Vector3();
      let smoothX = -1.15;
      let smoothY = 0.14;
      let smoothZoom = 2.8;
      let introT = 0;

      if (readingTextRef.current) {
        readingTextRef.current.textContent = lastQuery;
      }

      setWebglReady(true);

      const tick = () => {
        if (disposed || !renderer) return;
        const dt = Math.min(0.05, clock.getDelta());
        const elapsed = clock.elapsedTime;
        introT = Math.min(1, introT + dt / 1.4);

        const rect = section.getBoundingClientRect();
        const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
        const scrollProgress = clamp01(-rect.top / scrollable);

        // Fade bottom overlay early on scroll
        if (overlayRef.current) {
          const fade = 1 - smoothstep(0, 0.22, scrollProgress);
          overlayRef.current.style.opacity = fade.toFixed(3);
          overlayRef.current.style.transform = `translate3d(0, ${(-scrollProgress * 90).toFixed(1)}px, 0)`;
        }

        // Camera dive & sphere expansion
        const dive = smoothstep(0.55, 0.88, scrollProgress);
        const fadeOut = 1 - smoothstep(0.84, 0.98, scrollProgress);
        camera.position.z = lerp(13, 10.6, smoothstep(0, 0.6, scrollProgress));

        const vh0 = viewHeightAtZ(0);
        const vw0 = vh0 * camera.aspect;
        const isPointerRecent = performance.now() / 1000 - pointer.lastMove < 4.5;

        const driftX = Math.sin(elapsed * 0.28) * layoutState.blockW * 0.34;
        const driftY = Math.sin(elapsed * 0.42 + 1.1) * layoutState.blockH * 0.28 + 0.16;

        let targetX = driftX;
        let targetY = driftY;
        if (isPointerRecent) {
          const maxX = layoutState.blockW * 0.56;
          const maxY = layoutState.blockH * 0.58;
          targetX = THREE.MathUtils.clamp(pointer.x * vw0 * 0.48, -maxX, maxX);
          targetY = THREE.MathUtils.clamp(pointer.y * vh0 * 0.48, -maxY, maxY);
        }

        const centerLerp = smoothstep(0.05, 0.58, scrollProgress);
        targetX = lerp(targetX, 0, centerLerp);
        targetY = lerp(targetY, 0.08, centerLerp);

        const prevX = smoothX;
        const prevY = smoothY;
        smoothX = THREE.MathUtils.damp(smoothX, targetX, 5.5, dt);
        smoothY = THREE.MathUtils.damp(smoothY, targetY, 5.5, dt);

        const vx = (smoothX - prevX) / Math.max(0.001, dt);
        const vy = (smoothY - prevY) / Math.max(0.001, dt);
        sphereGroup.position.set(smoothX, smoothY, 0);
        sphereGroup.rotation.y = THREE.MathUtils.damp(
          sphereGroup.rotation.y,
          THREE.MathUtils.clamp(vx * 0.05, -0.18, 0.18),
          7,
          dt
        );
        sphereGroup.rotation.x = THREE.MathUtils.damp(
          sphereGroup.rotation.x,
          THREE.MathUtils.clamp(-vy * 0.05, -0.18, 0.18),
          7,
          dt
        );

        const fillScale = (Math.hypot(vw0, vh0) / (2 * layoutState.sphereR)) * 1.55;
        const scale = lerp(1, fillScale, dive) * (0.85 + 0.15 * introT);
        sphereGroup.scale.setScalar(scale);
        glassMesh.scale.set(
          layoutState.sphereR,
          layoutState.sphereR,
          layoutState.sphereR * lerp(0.42, 0.16, dive)
        );
        bezelMesh.scale.setScalar(layoutState.sphereR);
        innerRimMesh.scale.setScalar(layoutState.sphereR);
        glassMesh.visible = scrollProgress < 0.78;
        bezelMesh.visible = scrollProgress < 0.72;
        innerRimMesh.visible = scrollProgress < 0.72;

        pointer.pulse = Math.max(0, pointer.pulse - dt * 1.8);
        const pulseBoost = Math.sin(Math.PI * (1 - pointer.pulse)) * 0.6 * (pointer.pulse > 0 ? 1 : 0);
        const targetZoom = lerp(2.8 + pulseBoost, 5.2, dive);
        smoothZoom = THREE.MathUtils.damp(smoothZoom, targetZoom, 8, dt);

        const projRatio = (camera.position.z - planeZ) / camera.position.z;
        const lensPlaneX = smoothX * projRatio;
        const lensPlaneY = smoothY * projRatio;
        const lensPlaneR = layoutState.sphereR * scale * projRatio * lerp(0.95, 2.0, dive);

        const backRatio = (camera.position.z - backdropZ) / camera.position.z;
        backdropMat!.uniforms.uLensW.value.set(smoothX * backRatio, smoothY * backRatio);
        backdropMat!.uniforms.uRW.value = layoutState.sphereR * scale * backRatio * lerp(0.95, 2.0, dive);
        backdropMat!.uniforms.uZoom.value = smoothZoom;

        let insideAnyLetter = false;
        let readCandidate: string | null = null;

        headlineMats.forEach((mat, idx) => {
          const w = layoutState.lineWs[idx];
          const h = layoutState.lineHs[idx];
          const y = layoutState.lineYs[idx];
          const u = lensPlaneX / w + 0.5;
          const v = (lensPlaneY - y) / h + 0.5;

          mat.uniforms.uLens.value.set(u, v);
          mat.uniforms.uR.value = lensPlaneR / h;
          mat.uniforms.uZoom.value = smoothZoom;
          mat.uniforms.uOpacity.value = introT * fadeOut;

          if (u >= 0.08 && u <= 0.92 && v >= 0.15 && v <= 0.85) {
            insideAnyLetter = true;
            const ms = layoutState.microScales[idx];
            readCandidate = queryAtMicroUV(microLayout!, u * ms.x, v * ms.y);
          }
        });

        if (readCandidate && readCandidate !== lastQuery) {
          lastQuery = readCandidate;
          if (readingTextRef.current) {
            readingTextRef.current.textContent = readCandidate;
          }
        }

        // Position READING callout cleanly on the sphere perimeter
        if (readingRef.current) {
          const visible = scrollProgress < 0.08;
          tmpV.set(smoothX, smoothY, 0).project(camera);
          tmpEdge.set(smoothX + layoutState.sphereR * scale, smoothY, 0).project(camera);
          const sx = (tmpV.x * 0.5 + 0.5) * layoutState.w;
          const sy = (-tmpV.y * 0.5 + 0.5) * layoutState.h;
          const sr = ((tmpEdge.x - tmpV.x) / 2) * layoutState.w;

          if (sx < layoutState.w * 0.48 && sy < layoutState.h * 0.55) currentSide = 'se';
          else if (sx >= layoutState.w * 0.48 && sy < layoutState.h * 0.55) currentSide = 'sw';
          else if (sx < layoutState.w * 0.48) currentSide = 'ne';
          else currentSide = 'nw';

          const angleMap = {
            ne: -Math.PI / 6,
            se: Math.PI / 6,
            nw: (-5 * Math.PI) / 6,
            sw: (5 * Math.PI) / 6,
          };
          const a = angleMap[currentSide];
          const px = sx + Math.cos(a) * sr;
          const py = sy + Math.sin(a) * sr;

          readingRef.current.dataset.side = currentSide;
          readingRef.current.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
          readingRef.current.style.opacity = visible ? (insideAnyLetter ? '1' : '0.45') : '0';
        }

        renderer.domElement.style.opacity = String(fadeOut);
        renderer.render(scene, camera);
        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);
      return cleanupListeners;
    };

    let cleanupFn = () => {};
    start().then((fn) => {
      if (typeof fn === 'function') cleanupFn = fn;
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      cleanupFn();
      envTexture?.dispose();
      microLayout?.texture.dispose();
      headlineTextures.forEach((ht) => ht.texture.dispose());
      backdropMat?.dispose();
      headlineMats.forEach((m) => m.dispose());
      renderer?.dispose();
    };
  }, [use3D]);

  return (
    <section
      ref={sectionRef}
      id="hero"
      data-theme="dark"
      className={`z-hero ${reduced ? 'z-hero--static' : ''} ${!use3D ? 'z-hero--fallback' : ''}`}
      aria-labelledby="hero-sr-title"
    >
      <div ref={stageRef} className="z-hero__stage">
        <div className="z-hero__gridBg" aria-hidden="true" />

        {use3D && (
          <div
            ref={canvasHostRef}
            className={`z-hero__canvas ${webglReady ? 'is-ready' : ''}`}
            data-asset-id={ASSET_IDS.heroSphere}
            aria-hidden="true"
          />
        )}

        {/* Fallback / Mobile / Reduced Motion Composition */}
        {(!use3D || !webglReady) && (
          <div className="z-hero__dom" aria-hidden="true">
            <span className="z-hero__domEyebrow">{SITE_CONFIG.hero.eyebrow}</span>
            <div className="z-hero__domWords">
              <span>{SITE_CONFIG.hero.lines[0]}</span>
              <span className="z-hero__domSecond">
                {SITE_CONFIG.hero.lines[1]}
                <span
                  className="z-hero__domLens"
                  data-asset-id={ASSET_IDS.heroSphere}
                >
                  <span className="z-hero__domLensQueries" data-asset-id={ASSET_IDS.querySet}>
                    {SITE_CONFIG.hero.queries.slice(0, 6).map((q, idx) => (
                      <span key={q} className={idx === 2 ? 'is-hot' : undefined}>
                        {q}
                      </span>
                    ))}
                  </span>
                </span>
              </span>
            </div>
            <div className="z-hero__domReading">
              <span className="z-hero__readingLabel">{SITE_CONFIG.hero.readingLabel}</span>
              <span className="z-hero__readingText">{fallbackQuery}</span>
            </div>
          </div>
        )}

        <div className="z-hero__vignette" aria-hidden="true" />

        {use3D && (
          <div
            ref={readingRef}
            className="z-hero__reading"
            data-side="se"
            data-asset-id={ASSET_IDS.querySet}
            aria-hidden="true"
          >
            <span className="z-hero__leader" />
            <span className="z-hero__readingBox">
              <span className="z-hero__readingLabel">{SITE_CONFIG.hero.readingLabel}</span>
              <span ref={readingTextRef} className="z-hero__readingText" />
            </span>
          </div>
        )}

        <h1 id="hero-sr-title" className="sr-only">
          {SITE_CONFIG.hero.srHeadline}
        </h1>

        <div ref={overlayRef} className="z-hero__overlay">
          {use3D && <p className="z-hero__eyebrow">{SITE_CONFIG.hero.eyebrow}</p>}

          <div className="z-hero__band">
            <div className="z-hero__left">
              <p className="z-hero__sub">{SITE_CONFIG.hero.sub}</p>
              <div className="z-hero__ctas">
                <button
                  type="button"
                  className="z-hero__primary"
                  onClick={onOpenAudit}
                >
                  {SITE_CONFIG.hero.primaryCta}
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M5 12h13M13 6l6 6-6 6"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
                <button
                  type="button"
                  className="z-hero__secondary"
                  onClick={() => {
                    if (window.scrollY > 40) {
                      onStartTour();
                    } else {
                      scrollToTarget('#film', 1100);
                    }
                  }}
                >
                  {SITE_CONFIG.hero.secondaryCta}
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M9 6l6 6-6 6"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            </div>

            <dl className="z-hero__dict">
              <dt>
                <span className="z-hero__word">{SITE_CONFIG.hero.dictionary.word}</span>
                <span className="z-hero__ipa">
                  {SITE_CONFIG.hero.dictionary.ipa}{' '}
                  <i>{SITE_CONFIG.hero.dictionary.pos}</i>
                </span>
              </dt>
              {SITE_CONFIG.hero.dictionary.senses.map((sense, i) => (
                <dd key={sense}>
                  <span className="z-hero__num">{i + 1}.</span>
                  <span>{sense}</span>
                </dd>
              ))}
            </dl>
          </div>

          {use3D && !reduced && (
            <p ref={hintRef} className="z-hero__hint">
              {SITE_CONFIG.hero.hint}
            </p>
          )}
        </div>
      </div>
    </section>
  );
};
