'use client';

import { ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import type { Project } from '../data/content';
import { HoverNameCursor } from './core/Cursor';

type WebVortexStageProps = {
  projects: Project[];
  progressRef: React.MutableRefObject<number>;
  activeInView: boolean;
  onOpenProject: (project: Project) => void;
};

type CardPreset = {
  bg: string;
  ink: string;
  accent: string;
};

const PRESETS: CardPreset[] = [
  { bg: '#161b18', ink: '#f5f5f2', accent: '#62b884' },
  { bg: '#211d1a', ink: '#f7f3eb', accent: '#d98a4e' },
  { bg: '#18181b', ink: '#f5f5f2', accent: '#e24c4e' },
];

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const easeOutQuart = (t: number) => 1 - (1 - t) ** 4;
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / Math.max(0.0001, e1 - e0));
  return t * t * (3 - 2 * t);
};

const BG_VERT = `varying vec2 vUv;
void main(){
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

const BG_FRAG = `precision highp float;
varying vec2 vUv;
uniform vec2 resolution;
uniform vec2 corePixel;
uniform vec3 stageColor;
uniform vec3 accentColor;
uniform float spin, disp, travel, openAmount, time;

float hash(vec2 p){
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main(){
  vec2 pixel = vUv * resolution;
  vec2 p = (pixel - corePixel) / max(resolution.y, 1.0);
  float r = length(p);
  float a = atan(p.y, p.x);
  float aspect = resolution.x / max(resolution.y, 1.0);

  float vignette = smoothstep(1.35, 0.15, length((vUv - 0.5) * vec2(aspect, 1.0)));
  float S = spin * 2.0 + disp * 0.25;
  float rays = pow((0.5 + 0.5 * sin(9.0 * a + 2.0 * S)) * (0.5 + 0.5 * sin(23.0 * a - 3.0 * S + 1.7)), 3.0)
    * exp(-2.3 * r) * smoothstep(0.0, 0.14, r);
  float rings = pow(1.0 - abs(fract(log(r + 0.001) * 2.4 - travel) - 0.5) * 2.0, 20.0)
    * smoothstep(0.06, 0.35, r) * exp(-1.1 * r);
  float halo = exp(-4.8 * r);
  float core = exp(-220.0 * r * r);

  vec3 tint = mix(vec3(0.92, 0.98, 0.94), accentColor, 0.45);
  vec3 col = stageColor * mix(0.68, 1.08, vignette);
  col += tint * (halo * 0.22 + rays * 0.12);
  col += vec3(1.0) * rings * 0.045;
  col += vec3(0.97, 0.99, 0.97) * core * 0.55;
  col *= 1.0 - openAmount * 0.42;
  col += (hash(pixel + fract(time) * 100.0) - 0.5) * 0.024;

  gl_FragColor = vec4(col, 1.0);
}`;

const CARD_VERT = `varying vec2 vUv;
varying vec3 vNormalView;
varying vec3 vViewDir;
void main(){
  vUv = uv;
  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
  vNormalView = normalize(normalMatrix * normal);
  vViewDir = normalize(-mvPos.xyz);
  gl_Position = projectionMatrix * mvPos;
}`;

const CARD_FRAG = `precision highp float;
varying vec2 vUv;
varying vec3 vNormalView;
varying vec3 vViewDir;
uniform sampler2D map;
uniform vec3 cardColor;
uniform vec3 stageColor;
uniform float alpha, fog, hover, glint;

float roundedBox(vec2 p, vec2 b, float r){
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main(){
  vec2 p = (vUv - 0.5) * vec2(1.6, 1.0);
  float d = roundedBox(p, vec2(0.8, 0.5), 0.07);
  float px = max(fwidth(d) * 1.2, 0.002);
  float coverage = 1.0 - smoothstep(-px, px, d);
  if(coverage * alpha < 0.002) discard;

  vec3 col = gl_FrontFacing ? texture2D(map, vUv).rgb : cardColor * 0.58;
  vec3 N = normalize(gl_FrontFacing ? vNormalView : -vNormalView);
  vec3 V = normalize(vViewDir);
  float facing = clamp(dot(N, V), 0.0, 1.0);

  col *= 0.86 + 0.14 * facing;
  float edgeGlow = smoothstep(-0.045, 0.0, d);
  float fresnel = pow(1.0 - facing, 3.0);
  vec3 lit = vec3(0.98, 0.99, 0.97);
  col += lit * (edgeGlow * 0.25 + fresnel * 0.2);

  float g = vUv.x * 0.85 + vUv.y * 0.4 - glint;
  if(glint > -0.4 && glint < 1.6){
    col += lit * 0.22 * exp(-60.0 * g * g);
  }
  col += hover * 0.045;
  col = mix(col, stageColor, clamp(fog, 0.0, 1.0));

  gl_FragColor = vec4(col, coverage * alpha);
}`;

function drawCardCanvas(
  canvas: HTMLCanvasElement,
  project: Project,
  preset: CardPreset,
  img: HTMLImageElement | null,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = 1024;
  const H = 640;
  canvas.width = W;
  canvas.height = H;

  ctx.fillStyle = preset.bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle top band
  ctx.fillStyle = preset.ink;
  ctx.font = '700 44px "Nura", "Montserrat", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(project.title, 42, 68);

  // Right brand pill
  const label = `${project.year} · WEB`;
  ctx.font = '600 22px "Montserrat", sans-serif';
  const tw = ctx.measureText(label).width;
  const pillW = tw + 56;
  const pillX = W - 40 - pillW;
  const pillY = 44;
  ctx.fillStyle = preset.accent;
  ctx.beginPath();
  ctx.roundRect(pillX, pillY, pillW, 46, 23);
  ctx.fill();

  ctx.fillStyle = '#111111';
  ctx.fillText(label, pillX + 28, pillY + 24);

  // Framed screenshot area
  const x = 32;
  const y = 128;
  const w = W - 64;
  const h = H - 160;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 22);
  ctx.clip();

  if (img && img.naturalWidth > 0) {
    const ia = img.naturalWidth / img.naturalHeight;
    const ba = w / h;
    let dw = w;
    let dh = h;
    let dx = x;
    let dy = y;
    if (ia > ba) {
      dw = h * ia;
      dx = x - (dw - w) / 2;
    } else {
      dh = w / ia;
      dy = y - (dh - h) / 2;
    }
    ctx.drawImage(img, dx, dy, dw, dh);
  } else {
    ctx.fillStyle = '#252a27';
    ctx.fillRect(x, y, w, h);
  }

  const grad = ctx.createLinearGradient(0, y + h * 0.55, 0, y + h);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(0,0,0,0.62)');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.font = '500 22px "Montserrat", sans-serif';
  ctx.fillText(project.discipline.toUpperCase(), x + 28, y + h - 32);
  ctx.restore();
}

function bendCardGeometry(geo: THREE.PlaneGeometry, k: number) {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const norm = geo.attributes.normal as THREE.BufferAttribute;
  const count = pos.count;
  const segX = 40;
  const w = 2.5;
  const h = 1.5625;

  for (let idx = 0; idx < count; idx += 1) {
    const ix = idx % (segX + 1);
    const iy = Math.floor(idx / (segX + 1));
    const u = ix / segX - 0.5;
    const v = 0.5 - iy / 1;
    const x = u * w;
    const y = v * h;

    if (Math.abs(k) < 1e-4) {
      pos.setXYZ(idx, x, y, 0);
      norm.setXYZ(idx, 0, 0, 1);
    } else {
      const a = x * k;
      pos.setXYZ(idx, Math.sin(a) / k, y, (1 - Math.cos(a)) / k);
      norm.setXYZ(idx, -Math.sin(a), 0, Math.cos(a));
    }
  }
  pos.needsUpdate = true;
  norm.needsUpdate = true;
}

export function WebVortexStage({
  projects,
  progressRef,
  activeInView,
  onOpenProject,
}: WebVortexStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  const activeInViewRef = useRef(activeInView);
  activeInViewRef.current = activeInView;

  const webProjects = useMemo(() => projects.slice(0, 3), [projects]);
  const count = webProjects.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  const openIndexRef = useRef<number | null>(null);
  const manualTargetRef = useRef<number | null>(null);
  const lastScrollProgressRef = useRef(0);
  const openProgressRef = useRef<number[]>(webProjects.map(() => 0));
  const openFromRef = useRef<number[]>(webProjects.map(() => 0));
  const openToRef = useRef<number[]>(webProjects.map(() => 0));
  const openStartRef = useRef<number[]>(webProjects.map(() => 0));
  const flightSignRef = useRef<number[]>(webProjects.map((_, i) => (i % 2 === 0 ? 1 : -1)));

  const selectCase = useCallback((nextIndex: number | null) => {
    const now = performance.now();
    const prev = openIndexRef.current;
    if (prev !== null && prev !== nextIndex) {
      openFromRef.current[prev] = openProgressRef.current[prev];
      openToRef.current[prev] = 0;
      openStartRef.current[prev] = now;
    }
    if (nextIndex !== null) {
      openFromRef.current[nextIndex] = openProgressRef.current[nextIndex];
      openToRef.current[nextIndex] = 1;
      openStartRef.current[nextIndex] = now;
      manualTargetRef.current = nextIndex;
      setActiveIndex(nextIndex);
    }
    openIndexRef.current = nextIndex;
    setOpenIndex(nextIndex);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (openIndexRef.current !== null) {
        if (event.key === 'Escape') {
          event.preventDefault();
          selectCase(null);
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          selectCase((openIndexRef.current + 1) % count);
        } else if (event.key === 'ArrowLeft') {
          event.preventDefault();
          selectCase((openIndexRef.current - 1 + count) % count);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [count, selectCase]);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas || count === 0) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setFallbackMode(true);
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    } catch {
      setFallbackMode(true);
      return;
    }

    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    const stageColor = new THREE.Color('#527a61');
    renderer.setClearColor(stageColor, 1);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 120);

    // Background shader plane
    const bgScene = new THREE.Scene();
    const bgCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const bgUniforms = {
      resolution: { value: new THREE.Vector2(1, 1) },
      corePixel: { value: new THREE.Vector2(0.5, 0.5) },
      stageColor: { value: stageColor.clone() },
      accentColor: { value: new THREE.Color(PRESETS[0].accent) },
      spin: { value: 0 },
      disp: { value: 0 },
      travel: { value: 0 },
      openAmount: { value: 0 },
      time: { value: 0 },
    };
    const bgGeo = new THREE.PlaneGeometry(2, 2);
    const bgMat = new THREE.ShaderMaterial({
      vertexShader: BG_VERT,
      fragmentShader: BG_FRAG,
      uniforms: bgUniforms,
      depthWrite: false,
      depthTest: false,
    });
    bgScene.add(new THREE.Mesh(bgGeo, bgMat));

    const cards = webProjects.map((project, index) => {
      const preset = PRESETS[index % PRESETS.length];
      const artCanvas = document.createElement('canvas');
      drawCardCanvas(artCanvas, project, preset, null);
      const tex = new THREE.CanvasTexture(artCanvas);
      tex.colorSpace = THREE.NoColorSpace;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        drawCardCanvas(artCanvas, project, preset, img);
        tex.needsUpdate = true;
      };
      img.src = project.cover;

      const geo = new THREE.PlaneGeometry(2.5, 1.5625, 40, 1);
      const mat = new THREE.ShaderMaterial({
        vertexShader: CARD_VERT,
        fragmentShader: CARD_FRAG,
        transparent: true,
        side: THREE.DoubleSide,
        uniforms: {
          map: { value: tex },
          cardColor: { value: new THREE.Color(preset.bg) },
          stageColor: { value: stageColor.clone() },
          alpha: { value: 1 },
          fog: { value: 0 },
          hover: { value: 0 },
          glint: { value: -1 },
        },
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.frustumCulled = false;
      scene.add(mesh);

      return {
        index,
        project,
        preset,
        tex,
        geo,
        mat,
        mesh,
        hover: 0,
        glint: -1,
        lastK: -1,
      };
    });

    let W = 1;
    let H = 1;
    const resize = () => {
      const rect = stage.getBoundingClientRect();
      W = Math.max(1, rect.width);
      H = Math.max(1, rect.height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.setSize(W, H, false);
      const tall = W / H < 0.85;
      camera.aspect = W / H;
      camera.fov = tall ? 62 : 50;
      camera.updateProjectionMatrix();
      bgUniforms.resolution.value.set(W, H);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(stage);

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const pointer = { x: 0, y: 0, clientX: 0, clientY: 0, inside: false };
    const look = { x: 0, y: 0 };
    let hoveredIdx = -1;

    const onPointerMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      const lx = e.clientX - rect.left;
      const ly = e.clientY - rect.top;
      pointer.clientX = lx;
      pointer.clientY = ly;
      pointer.x = (lx / W) * 2 - 1;
      pointer.y = -(ly / H) * 2 + 1;
      pointer.inside = lx >= 0 && lx <= W && ly >= 0 && ly <= H;
    };

    const onPointerLeave = () => {
      pointer.inside = false;
      hoveredIdx = -1;
      if (pillRef.current) pillRef.current.style.opacity = '0';
      stage.style.cursor = '';
    };

    const onStageClick = (e: MouseEvent) => {
      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest('button, a, .web-case-panel, .web-ticks')) return;
      if (openIndexRef.current !== null) return;
      if (hoveredIdx >= 0) {
        selectCase(hoveredIdx);
      }
    };

    stage.addEventListener('pointermove', onPointerMove, { passive: true });
    stage.addEventListener('pointerleave', onPointerLeave);
    stage.addEventListener('click', onStageClick);

    let disp = reducedMotion ? 0 : -5.5;
    let spin = 0;
    let warp = 0;
    let openAmount = 0;
    let lastTime = performance.now();
    let reportedIndex = 0;
    const accentColor = new THREE.Color(PRESETS[0].accent);

    const worldUp = new THREE.Vector3(0, 1, 0);
    const nVec = new THREE.Vector3();
    const upVec = new THREE.Vector3();
    const rightVec = new THREE.Vector3();
    const rotMat = new THREE.Matrix4();
    const spiralQuat = new THREE.Quaternion();
    const targetQuat = new THREE.Quaternion();
    const rollQuat = new THREE.Quaternion();
    const spiralPos = new THREE.Vector3();
    const targetPos = new THREE.Vector3();
    const coreWorld = new THREE.Vector3();
    const viewDir = new THREE.Vector3(0, 0, 1);

    let raf = 0;
    let dead = false;

    const tick = () => {
      if (dead) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const sp = clamp(progressRef.current);
      if (Math.abs(sp - lastScrollProgressRef.current) > 0.015) {
        manualTargetRef.current = null;
        lastScrollProgressRef.current = sp;
      }

      const targetDisp = manualTargetRef.current !== null
        ? manualTargetRef.current
        : sp * Math.max(0, count - 1);

      const prevDisp = disp;
      const rate = reducedMotion ? 40 : 6;
      disp += (targetDisp - disp) * (1 - Math.exp(-rate * dt));
      const vel = (disp - prevDisp) / dt;
      warp += (clamp(Math.abs(vel) * 0.32, 0, 1.3) - warp) * (1 - Math.exp(-5 * dt));

      const anyOpen = openIndexRef.current !== null;
      openAmount += ((anyOpen ? 1 : 0) - openAmount) * (1 - Math.exp(-5 * dt));
      if (!reducedMotion) {
        spin += dt * 0.03 * (1 - openAmount * 0.7);
      }

      if (pointer.inside && !reducedMotion) {
        look.x += (pointer.x - look.x) * (1 - Math.exp(-3 * dt));
        look.y += (pointer.y - look.y) * (1 - Math.exp(-3 * dt));
      } else {
        look.x += (0 - look.x) * (1 - Math.exp(-3 * dt));
        look.y += (0 - look.y) * (1 - Math.exp(-3 * dt));
      }

      camera.rotation.set(look.y * 0.035, -look.x * 0.05, 0);
      camera.updateMatrixWorld();

      const nearest = Math.round(clamp(disp, 0, Math.max(0, count - 1)));
      if (nearest !== reportedIndex) {
        reportedIndex = nearest;
        setActiveIndex(nearest);
      }

      if (barRef.current) {
        const fill = count > 1 ? clamp(disp / (count - 1)) : 1;
        barRef.current.style.transform = `scaleY(${fill})`;
      }

      const tall = W / H < 0.85;
      // Redline spec rig: front card on the left, following cards climb over
      // the top, down the right side and recede into the light.
      const axisX = tall ? 0.65 : 1.6;
      const axisY = tall ? -0.75 : -0.45;
      const radius = tall ? 2.45 : 2.8;
      const step = tall ? 0.82 : 0.8;
      const z0 = tall ? -6.4 : -5.4;
      const dz = tall ? 1.4 : 1.35;
      const tilt = tall ? 0.95 : 0.86;
      const theta0 = tall ? 1.95 : 2.75;

      const targetAccent = new THREE.Color(PRESETS[(openIndexRef.current ?? nearest) % PRESETS.length].accent);
      accentColor.lerp(targetAccent, 1 - Math.exp(-3 * dt));

      coreWorld.set(axisX, axisY, z0 - dz * 12).project(camera);
      bgUniforms.corePixel.value.set((coreWorld.x * 0.5 + 0.5) * W, (coreWorld.y * 0.5 + 0.5) * H);
      bgUniforms.accentColor.value.copy(accentColor);
      bgUniforms.spin.value = spin;
      bgUniforms.disp.value = disp;
      bgUniforms.travel.value = disp * 0.5 + now * 0.00004;
      bgUniforms.openAmount.value = openAmount;
      bgUniforms.time.value = now * 0.001;

      // Update flight openProgress per card
      for (let i = 0; i < count; i += 1) {
        const to = openToRef.current[i];
        const from = openFromRef.current[i];
        if (Math.abs(openProgressRef.current[i] - to) > 0.001) {
          const dur = reducedMotion ? 260 : to > from ? 880 : 760;
          const t = clamp((now - openStartRef.current[i]) / dur);
          const eased = to > from ? easeInOutCubic(t) : easeOutQuart(t);
          openProgressRef.current[i] = from + (to - from) * eased;
        } else {
          openProgressRef.current[i] = to;
        }
      }

      // Hover raycast
      if (pointer.inside && !anyOpen && activeInViewRef.current) {
        ndc.set(pointer.x, pointer.y);
        raycaster.setFromCamera(ndc, camera);
        const meshes = cards.filter((c) => c.mat.uniforms.alpha.value > 0.35).map((c) => c.mesh);
        const hits = raycaster.intersectObjects(meshes, false);
        const hitMesh = hits[0]?.object;
        hoveredIdx = cards.findIndex((c) => c.mesh === hitMesh);
      } else {
        hoveredIdx = -1;
      }

      stage.style.cursor = hoveredIdx >= 0 ? 'pointer' : '';
      if (pillRef.current) {
        if (hoveredIdx >= 0 && !anyOpen) {
          pillRef.current.style.opacity = '1';
          pillRef.current.style.transform = `translate3d(${pointer.clientX + 18}px, ${pointer.clientY + 18}px, 0) scale(1)`;
          pillRef.current.innerHTML = `<i style="background:${cards[hoveredIdx].preset.accent}"></i><span>${cards[hoveredIdx].project.title}</span><small>View</small>`;
        } else {
          pillRef.current.style.opacity = '0';
          pillRef.current.style.transform = `translate3d(${pointer.clientX + 18}px, ${pointer.clientY + 18}px, 0) scale(0.75)`;
        }
      }

      const slotRect = slotRef.current?.getBoundingClientRect();
      const stageRect = stage.getBoundingClientRect();

      cards.forEach((c) => {
        const isHovered = hoveredIdx === c.index;
        c.hover += ((isHovered ? 1 : 0) - c.hover) * (1 - Math.exp(-9 * dt));
        if (isHovered && c.glint < -0.5) c.glint = -0.35;
        if (c.glint > -0.5) {
          c.glint += dt * 2.1;
          if (c.glint > 1.7) c.glint = -1;
        }

        let X = (((c.index - disp) % count) + count) % count;
        if (X > count * 0.5) X -= count;

        // Spec direction -1: front card left, rest climb over the top.
        const U = theta0 - X * step * (1 - warp * 0.06) + spin;
        const z = z0 - X * dz * (1 + warp * 0.2);

        spiralPos.set(
          axisX + radius * Math.cos(U) - c.hover * 0.32 * Math.cos(U),
          axisY + radius * Math.sin(U) - c.hover * 0.32 * Math.sin(U),
          z + c.hover * 0.3,
        );

        nVec.set(-Math.cos(U), -Math.sin(U), tilt * (1 + c.hover * 0.35)).normalize();
        upVec.copy(worldUp).addScaledVector(nVec, -nVec.y).normalize();
        rightVec.crossVectors(upVec, nVec).normalize();
        rotMat.makeBasis(rightVec, upVec, nVec);
        spiralQuat.setFromRotationMatrix(rotMat);

        const op = openProgressRef.current[c.index];

        if (op > 0.001 && slotRect && slotRect.width > 20) {
          const F = Math.max(40, Math.min(slotRect.width, slotRect.height * 1.6));
          const fovRad = (camera.fov * Math.PI) / 180;
          const D = (2.5 * H) / (2 * F * Math.tan(fovRad / 2));
          const slotCenterX = slotRect.left - stageRect.left + slotRect.width / 2;
          const slotCenterY = slotRect.top - stageRect.top + slotRect.height / 2;
          const ndcX = (slotCenterX / W) * 2 - 1;
          const ndcY = 1 - (slotCenterY / H) * 2;
          const halfH = D * Math.tan(fovRad / 2);
          const halfW = halfH * (W / H);

          targetPos.set(ndcX * halfW, ndcY * halfH, -D).applyMatrix4(camera.matrixWorld);
          spiralPos.lerp(targetPos, op);
          spiralPos.z += Math.sin(Math.PI * op) * 0.7;

          targetQuat.setFromEuler(new THREE.Euler(look.y * 0.08, -look.x * 0.12, 0));
          spiralQuat.slerp(targetQuat, op);
          rollQuat.setFromAxisAngle(viewDir, Math.sin(Math.PI * op) * 0.18 * flightSignRef.current[c.index]);
          spiralQuat.multiply(rollQuat);
        }

        c.mesh.position.copy(spiralPos);
        c.mesh.quaternion.copy(spiralQuat);
        c.mesh.scale.setScalar(1 + c.hover * 0.035);
        c.mesh.renderOrder = op > 0.02 ? 10 : Math.round(10 + spiralPos.z);
        c.mat.depthTest = op <= 0.02;

        const k = 0.42 * (1 + warp * 0.9) * (1 - c.hover * 0.25) * (1 - smoothstep(0.12, 0.85, op));
        if (Math.abs(k - c.lastK) > 0.004) {
          bendCardGeometry(c.geo, k);
          c.lastK = k;
        }

        const depthFade = smoothstep(2.1, 0.4, Math.abs(X));
        const dim = 1 - openAmount * (1 - op) * 0.6;
        const alpha = (depthFade + (1 - depthFade) * op) * dim;
        const fog = clamp((Math.abs(X) * 0.22) * (1 - op) + openAmount * (1 - op) * 0.6);

        c.mesh.visible = alpha > 0.005;
        c.mat.uniforms.alpha.value = alpha;
        c.mat.uniforms.fog.value = fog;
        c.mat.uniforms.hover.value = c.hover;
        c.mat.uniforms.glint.value = c.glint;
      });

      if (activeInViewRef.current) {
        renderer.autoClear = false;
        renderer.clear();
        renderer.render(bgScene, bgCam);
        renderer.render(scene, camera);
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerleave', onPointerLeave);
      stage.removeEventListener('click', onStageClick);
      cards.forEach((c) => {
        c.tex.dispose();
        c.geo.dispose();
        c.mat.dispose();
      });
      bgGeo.dispose();
      bgMat.dispose();
      renderer.dispose();
    };
  }, [count, progressRef, selectCase, webProjects]);

  const currentProject = webProjects[activeIndex] ?? webProjects[0];
  const openProject = openIndex !== null ? webProjects[openIndex] : null;
  const hoveredWebProject = openIndex === null ? currentProject : null;

  return (
    <div
      className={`web-vortex-stage ${openIndex !== null ? 'is-case-open' : ''}`}
      ref={stageRef}
      role="region"
      aria-label="Web projects circular 3D carousel"
      data-cursor-parent
    >
      {hoveredWebProject && <HoverNameCursor label={hoveredWebProject.title} color="#527a61" />}
      {!fallbackMode ? (
        <canvas className="web-vortex-canvas" ref={canvasRef} />
      ) : (
        <div className="web-fallback-row">
          {webProjects.map((project, idx) => (
            <button
              key={project.id}
              type="button"
              className="web-fallback-card"
              onClick={() => selectCase(idx)}
            >
              <img src={project.cover} alt={project.alt} />
            </button>
          ))}
        </div>
      )}

      {/* Info appears only after a card is clicked (case panel below). */}
      <div className="web-meter" aria-label="Web projects index">
        <div className="web-ticks">
          {webProjects.map((project, index) => (
            <button
              key={project.id}
              type="button"
              className={`web-tick ${activeIndex === index ? 'is-active' : ''}`}
              aria-label={`Focus ${project.title}`}
              onClick={() => {
                manualTargetRef.current = index;
                setActiveIndex(index);
              }}
            >
              <span />
            </button>
          ))}
        </div>
        <div className="web-bar">
          <div className="web-bar-fill" ref={barRef} />
        </div>
      </div>

      <div className="web-follow-pill" ref={pillRef} aria-hidden="true" />

      {/* Shared-element target slot & split case-study details panel */}
      <div className={`web-case-layer ${openProject ? 'is-open' : ''}`} aria-hidden={!openProject}>
        <div className="web-case-backdrop" onClick={() => selectCase(null)} />
        <div className="web-case-slot" ref={slotRef} />
        {openProject && openIndex !== null && (
          <aside className="web-case-panel" role="dialog" aria-modal="false" aria-label={`${openProject.title} project details`}>
            <button
              type="button"
              className="web-case-close"
              onClick={() => selectCase(null)}
              aria-label="Close project details"
            >
              <X size={18} />
            </button>
            <div className="web-case-kicker">
              <i style={{ background: PRESETS[openIndex % PRESETS.length].accent }} />
              {openProject.year}
            </div>
            <h3>{openProject.title}</h3>
            <p className="web-case-desc">{openProject.description}</p>
            <div className="web-case-specs">
              <div>
                <span>Role</span>
                <strong>{openProject.discipline}</strong>
              </div>
              <div>
                <span>Year</span>
                <strong>{openProject.year}</strong>
              </div>
            </div>
            <div className="web-case-actions">
              {openProject.href ? (
                <a
                  className="web-case-live"
                  href={openProject.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  OPEN LIVE SITE <ArrowUpRight size={15} />
                </a>
              ) : (
                <button
                  type="button"
                  className="web-case-live"
                  onClick={() => onOpenProject(openProject)}
                >
                  VIEW PROJECT <ArrowUpRight size={15} />
                </button>
              )}
              <div className="web-case-nav">
                <button
                  type="button"
                  aria-label="Previous web project"
                  onClick={() => selectCase((openIndex - 1 + count) % count)}
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  aria-label="Next web project"
                  onClick={() => selectCase((openIndex + 1) % count)}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
