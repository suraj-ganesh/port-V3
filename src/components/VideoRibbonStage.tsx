'use client';

import { ChevronDown, Play, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import type { Project } from '../data/content';
import { HoverNameCursor } from './core/Cursor';

type VideoRibbonStageProps = {
  projects: Project[];
  progressRef: React.MutableRefObject<number>;
  activeInView: boolean;
  onOpenProject: (project: Project) => void;
};

type CardRect = {
  x: number;
  y: number;
  w: number;
  h: number;
  vw: number;
  vh: number;
  c: number;
  r: number;
};

type RibbonCard = {
  i: number;
  project: Project;
  video: HTMLVideoElement;
  videoTex: THREE.VideoTexture;
  posterTex: THREE.Texture;
  geo: THREE.PlaneGeometry;
  mat: THREE.ShaderMaterial;
  mesh: THREE.Mesh;
  rect: CardRect | null;
};

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
const span = (p: number, a: number, b: number) => clamp((p - a) / Math.max(0.0001, b - a));

const VERT_SRC = `varying vec2 vUv;
void main(){
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const FRAG_SRC = `uniform sampler2D map;
uniform sampler2D posterMap;
uniform vec2 cover;
uniform vec2 posterCover;
uniform float aspect, ready, posterReady, radius, hover;
varying vec2 vUv;

void main(){
  vec2 q = (abs(vUv - 0.5) - 0.5) * vec2(aspect, 1.0) + radius;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
  float px = fwidth(d);
  float a = 1.0 - smoothstep(-px, px, d);
  if(a < 0.01) discard;

  vec2 uv = vUv;
  if(!gl_FrontFacing) uv.x = 1.0 - uv.x;

  vec3 fallbackCol = mix(vec3(0.11, 0.11, 0.11), texture2D(posterMap, (uv - 0.5) * posterCover + 0.5).rgb, posterReady);
  vec3 vidCol = texture2D(map, (uv - 0.5) * cover + 0.5).rgb;
  vec3 col = mix(fallbackCol, vidCol, ready);

  float edge = smoothstep(-0.012 - px, -0.012, d);
  vec3 rim = mix(vec3(0.95, 0.94, 0.92), vec3(0.88, 0.16, 0.16), hover * 0.65);
  col = mix(col, rim, edge * (0.14 + hover * 0.28));
  col += hover * 0.04;

  gl_FragColor = vec4(col, a);
}`;

export function VideoRibbonStage({
  projects,
  progressRef,
  activeInView,
  onOpenProject,
}: VideoRibbonStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const ruleRef = useRef<HTMLDivElement>(null);
  const seeMoreRef = useRef<HTMLDivElement>(null);
  const activeInViewRef = useRef(activeInView);
  const onOpenRef = useRef(onOpenProject);
  const [fallbackMode, setFallbackMode] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [hoveredProject, setHoveredProject] = useState<Project | null>(null);

  activeInViewRef.current = activeInView;
  onOpenRef.current = onOpenProject;

  const ribbonProjects = useMemo(() => projects.slice(0, 8), [projects]);
  const extraCount = Math.max(projects.length - ribbonProjects.length, 0);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setExpanded(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setFallbackMode(true);
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setFallbackMode(true);
      return;
    }

    renderer.setClearColor(0, 0);
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    const scene = new THREE.Scene();
    const FOV = 35;
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);

    // Build fixed 3D ribbon rail (Pasted text #1)
    let path: THREE.CatmullRomCurve3;
    let PATH_L = 1;
    const SAMPLES = 1200;
    const pathP: THREE.Vector3[] = [];
    const pathT: THREE.Vector3[] = [];
    const PH0 = -1.5;
    const PH1 = Math.PI * 2 + 1.35;

    const buildPath = () => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 160; i += 1) {
        const t = i / 160;
        const ph = mix(PH0, PH1, t);
        const cs = Math.cos(ph);
        const u = 2 * t - 1;
        const depth = cs > 0 ? 7.6 + 16.4 * cs ** 0.9 : 7.6 + 2.2 * cs;
        const edge = 0.84 + 0.5 * span(0.14 - t, 0, 0.14) + 0.8 * span(t, 0.84, 1);
        pts.push(
          new THREE.Vector3(
            edge * Math.sin(ph) * depth * 0.561,
            0.5 * Math.sign(u) * Math.abs(u) ** 1.4 * depth * 0.63,
            -depth,
          ),
        );
      }
      path = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
      path.arcLengthDivisions = 1500;
      PATH_L = path.getLength();
      pathP.length = 0;
      pathT.length = 0;
      for (let i = 0; i <= SAMPLES; i += 1) {
        const u = i / SAMPLES;
        pathP.push(path.getPointAt(u));
        pathT.push(path.getTangentAt(u));
      }
    };

    const at = (s: number, op: THREE.Vector3, ot: THREE.Vector3) => {
      const f = clamp(s / PATH_L) * SAMPLES;
      const i = Math.min(SAMPLES - 1, Math.floor(f));
      const k = f - i;
      op.lerpVectors(pathP[i], pathP[i + 1], k);
      ot.lerpVectors(pathT[i], pathT[i + 1], k).normalize();
    };

    const CARD_W = 1.95;
    const CARD_H = 1.24;
    const GAP = 0.03;
    const STEP = CARD_W + GAP;
    const NX = 28;
    const NY = 3;
    const cardAspect = CARD_W / CARD_H;

    const loader = new THREE.TextureLoader();
    const cards: RibbonCard[] = ribbonProjects.map((project, i) => {
      const video = document.createElement('video');
      Object.assign(video, {
        crossOrigin: 'anonymous',
        muted: true,
        loop: true,
        playsInline: true,
        preload: 'metadata',
        src: project.videoSrc ?? '',
      });
      video.setAttribute('playsinline', '');

      const videoTex = new THREE.VideoTexture(video);
      videoTex.colorSpace = THREE.NoColorSpace;
      videoTex.minFilter = THREE.LinearFilter;
      videoTex.magFilter = THREE.LinearFilter;
      videoTex.generateMipmaps = false;

      const placeholderTex = new THREE.DataTexture(new Uint8Array([28, 28, 28, 255]), 1, 1);
      placeholderTex.needsUpdate = true;

      const geo = new THREE.PlaneGeometry(1, 1, NX, NY);
      const mat = new THREE.ShaderMaterial({
        vertexShader: VERT_SRC,
        fragmentShader: FRAG_SRC,
        transparent: true,
        side: THREE.DoubleSide,
        uniforms: {
          map: { value: videoTex },
          posterMap: { value: placeholderTex },
          cover: { value: new THREE.Vector2(1, 1) },
          posterCover: { value: new THREE.Vector2(1, 1) },
          aspect: { value: cardAspect },
          ready: { value: 0 },
          posterReady: { value: 0 },
          radius: { value: 0.022 },
          hover: { value: 0 },
        },
      });

      const posterTex = loader.load(project.cover, (loaded) => {
        loaded.colorSpace = THREE.NoColorSpace;
        loaded.minFilter = THREE.LinearFilter;
        loaded.magFilter = THREE.LinearFilter;
        const img = loaded.image as { width?: number; height?: number } | undefined;
        const pa = img?.width && img?.height ? img.width / img.height : cardAspect;
        mat.uniforms.posterCover.value.set(pa > cardAspect ? cardAspect / pa : 1, pa > cardAspect ? 1 : pa / cardAspect);
        mat.uniforms.posterMap.value = loaded;
        mat.uniforms.posterReady.value = 1;
      });

      const onLoadedData = () => {
        if (!video.videoWidth || !video.videoHeight) return;
        const va = video.videoWidth / video.videoHeight;
        mat.uniforms.cover.value.set(va > cardAspect ? cardAspect / va : 1, va > cardAspect ? 1 : va / cardAspect);
        mat.uniforms.ready.value = 1;
      };
      video.addEventListener('loadeddata', onLoadedData);

      const mesh = new THREE.Mesh(geo, mat);
      mesh.frustumCulled = false;
      scene.add(mesh);

      return { i, project, video, videoTex, posterTex, geo, mat, mesh, rect: null };
    });

    const GZ = 8;
    let W = 1;
    let H = 1;
    let asp = 1;
    let cols = 4;
    let rows = 2;
    let tanH = 0.3153;

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      W = Math.max(1, rect.width);
      H = Math.max(1, rect.height);
      asp = W / H;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(W, H, false);
      camera.aspect = asp;
      camera.fov = asp < 16 / 9 ? (Math.atan(0.561 / asp) * 360) / Math.PI : FOV;
      camera.updateProjectionMatrix();
      tanH = Math.tan((camera.fov * Math.PI) / 360);
      cols = asp < 0.85 ? 2 : 4;
      rows = asp < 0.85 ? 4 : 2;
    };

    const grid = (i: number): CardRect => {
      const vh = 2 * GZ * tanH;
      const vw = vh * asp;
      const gw = vw * (cols === 4 ? 0.78 : 0.86);
      const gap = gw * 0.02;
      const cw = (gw - gap * (cols - 1)) / cols;
      const ch = cw / cardAspect;
      const gh = ch * rows + gap * 1.45 * (rows - 1);
      const c = i % cols;
      const r = Math.floor(i / cols);
      return {
        x: -gw / 2 + cw / 2 + c * (cw + gap),
        y: gh / 2 - ch / 2 - r * (ch + gap * 1.45) - vh * 0.03,
        w: cw,
        h: ch,
        vw,
        vh,
        c,
        r,
      };
    };

    resize();
    buildPath();
    const ro = new ResizeObserver(resize);
    ro.observe(stage);

    const op = new THREE.Vector3();
    const ot = new THREE.Vector3();
    const up = new THREE.Vector3();
    const Y = new THREE.Vector3(0, 1, 0);
    const vp = new THREE.Vector3();

    const poseRibbon = (c: RibbonCard, head: number) => {
      const pos = c.geo.attributes.position as THREE.BufferAttribute;
      const centre = head - c.i * STEP;
      for (let iy = 0; iy <= NY; iy += 1) {
        for (let ix = 0; ix <= NX; ix += 1) {
          const k = iy * (NX + 1) + ix;
          const lu = ix / NX - 0.5;
          const lv = 0.5 - iy / NY;
          at(centre + lu * CARD_W, op, ot);
          up.copy(Y).addScaledVector(ot, -Y.dot(ot)).normalize();
          vp.copy(op).addScaledVector(up, lv * CARD_H);
          pos.setXYZ(k, vp.x, vp.y, vp.z);
        }
      }
      pos.needsUpdate = true;
    };

    const poseGrid = (c: RibbonCard, q: number) => {
      const g = grid(c.i);
      const pos = c.geo.attributes.position as THREE.BufferAttribute;
      const dx = g.c - (cols - 1) / 2;
      const dy = g.r < rows / 2 ? 1 : -1;
      const ox = dx * g.vw * 0.55 * (1 - q);
      const oy = dy * g.vh * (Math.abs(dx) < 0.7 ? 0.85 : 0.38) * (1 - q);
      const tilt = (1 - q) * 0.22 * (dx || 0.5) * dy;
      const cs = Math.cos(tilt);
      const sn = Math.sin(tilt);

      for (let iy = 0; iy <= NY; iy += 1) {
        for (let ix = 0; ix <= NX; ix += 1) {
          const k = iy * (NX + 1) + ix;
          const x = (ix / NX - 0.5) * g.w;
          const y = (0.5 - iy / NY) * g.h;
          pos.setXYZ(
            k,
            g.x + ox + x * cs - y * sn,
            g.y + oy + x * sn + y * cs,
            -GZ - (1 - q) * 0.55 * Math.sin((ix / NX) * Math.PI),
          );
        }
      }
      pos.needsUpdate = true;
      c.rect = g;
    };

    let p = clamp(progressRef.current);
    let hoveredIndex = -1;
    const hoverValues = cards.map(() => 0);

    const hitTestGrid = (clientX: number, clientY: number) => {
      if (p < 0.72) return null;
      const rect = stage.getBoundingClientRect();
      const nx = (clientX - rect.left) / W - 0.5;
      const ny = 0.5 - (clientY - rect.top) / H;
      for (const c of cards) {
        const g = c.rect;
        if (!g) continue;
        const x = nx * g.vw;
        const y = ny * g.vh;
        if (Math.abs(x - g.x) < g.w / 2 && Math.abs(y - g.y) < g.h / 2) {
          return c;
        }
      }
      return null;
    };

    const onPointerMove = (e: PointerEvent) => {
      const hit = hitTestGrid(e.clientX, e.clientY);
      hoveredIndex = hit ? hit.i : -1;
      setHoveredProject(hit ? hit.project : null);
      stage.style.cursor = hit ? 'pointer' : '';
      const pill = pillRef.current;
      if (pill) {
        pill.style.opacity = hit ? '1' : '0';
        if (hit) {
          pill.textContent = hit.project.title;
          const rect = stage.getBoundingClientRect();
          pill.style.transform = `translate3d(${e.clientX - rect.left + 16}px, ${e.clientY - rect.top + 16}px, 0)`;
        }
      }
    };

    const onPointerLeave = () => {
      hoveredIndex = -1;
      setHoveredProject(null);
      stage.style.cursor = '';
      if (pillRef.current) pillRef.current.style.opacity = '0';
    };

    const onStageClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('button')) return;
      const hit = hitTestGrid(e.clientX, e.clientY);
      if (hit) {
        onOpenRef.current(hit.project);
      }
    };

    stage.addEventListener('pointermove', onPointerMove, { passive: true });
    stage.addEventListener('pointerleave', onPointerLeave);
    stage.addEventListener('click', onStageClick);

    const RIB_A = 0.04;
    const RIB_B = 0.58;
    let raf = 0;
    let dead = false;

    const tick = () => {
      if (dead) return;
      const target = clamp(progressRef.current);
      p += (target - p) * 0.1;
      if (Math.abs(target - p) < 0.0001) p = target;

      if (ruleRef.current) {
        ruleRef.current.style.transform = `scaleX(${ease(span(p, 0.66, 0.84))})`;
      }
      if (seeMoreRef.current) {
        const showMore = span(p, 0.72, 0.88);
        seeMoreRef.current.style.opacity = String(showMore);
        seeMoreRef.current.style.transform = `translate3d(0, ${(1 - showMore) * 18}px, 0)`;
        seeMoreRef.current.style.pointerEvents = showMore > 0.35 ? 'auto' : 'none';
      }

      const pr = span(p, RIB_A, RIB_B);
      const head = mix(CARD_W * 1.15, PATH_L + cards.length * STEP, pr);

      for (const c of cards) {
        const s = head - c.i * STEP;
        const end = PATH_L - CARD_W;
        if (s < end) {
          c.mesh.visible = s > CARD_W * 0.45;
          c.rect = null;
          if (c.mesh.visible) poseRibbon(c, head);
        } else {
          const st = mix(RIB_A, RIB_B, (end + c.i * STEP) / (PATH_L + cards.length * STEP));
          const q = easeOutCubic(span(p, st, st + 0.16));
          c.mesh.visible = q > 0.001;
          if (c.mesh.visible) poseGrid(c, q);
        }

        hoverValues[c.i] += ((hoveredIndex === c.i ? 1 : 0) - hoverValues[c.i]) * 0.14;
        c.mat.uniforms.hover.value = hoverValues[c.i];

        if (activeInViewRef.current && c.mesh.visible && c.video.src) {
          if (c.video.paused) c.video.play().catch(() => undefined);
        } else if (!c.video.paused) {
          c.video.pause();
        }
      }

      if (activeInViewRef.current) {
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
        c.video.pause();
        c.video.removeAttribute('src');
        c.video.load();
        c.videoTex.dispose();
        c.posterTex.dispose();
        c.geo.dispose();
        c.mat.dispose();
      });
      renderer.dispose();
    };
  }, [ribbonProjects]);

  return (
    <div className="video-ribbon-stage" ref={stageRef} data-cursor-parent>
      {hoveredProject && <HoverNameCursor label={hoveredProject.title} color="#c40002" />}
      {!fallbackMode ? (
        <>
          <div className="video-ribbon-rule" ref={ruleRef} aria-hidden="true" />
          <canvas className="video-ribbon-canvas" ref={canvasRef} />
          <div className="video-ribbon-pill" ref={pillRef} aria-hidden="true" />

          {/* Accessible keyboard / fallback quick-select row */}
          <div className="sr-only">
            {ribbonProjects.map((project) => (
              <button key={project.id} type="button" onClick={() => onOpenProject(project)}>
                Play {project.title}
              </button>
            ))}
          </div>

          <div className="video-see-more-wrap" ref={seeMoreRef}>
            {extraCount > 0 && (
              <button
                className="project-more"
                type="button"
                onClick={() => setExpanded(true)}
                aria-expanded={expanded}
              >
                SEE MORE
                <ChevronDown size={15} aria-hidden="true" />
              </button>
            )}
          </div>
        </>
      ) : (
        <div className="video-fallback-grid">
          {ribbonProjects.map((project) => (
            <button
              className="video-fallback-card"
              type="button"
              key={project.id}
              onClick={() => onOpenProject(project)}
              onMouseEnter={() => setHoveredProject(project)}
              onMouseLeave={() => setHoveredProject(null)}
            >
              <img src={project.cover} alt={project.alt} loading="lazy" />
              <span className="video-fallback-play"><Play size={13} fill="currentColor" /></span>
            </button>
          ))}
          {extraCount > 0 && (
            <div className="video-see-more-wrap is-static">
              <button className="project-more" type="button" onClick={() => setExpanded(true)}>
                SEE MORE
                <ChevronDown size={15} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}

      {expanded && (
        <div className="chapter-drawer chapter-drawer-video" role="dialog" aria-label="All video projects">
          <div className="chapter-drawer-bar">
            <div>
              <h4>All videos</h4>
            </div>
            <button className="chapter-drawer-close" type="button" onClick={() => setExpanded(false)}>
              CLOSE <X size={15} aria-hidden="true" />
            </button>
          </div>
          <div className="chapter-drawer-grid">
            {projects.map((project) => (
              <button
                className="chapter-drawer-card"
                type="button"
                key={project.id}
                onClick={() => onOpenProject(project)}
              >
                <div className="chapter-drawer-thumb">
                  <img src={project.cover} alt={project.alt} loading="lazy" />
                  <span className="project-launch"><Play size={14} fill="currentColor" /></span>
                </div>
                <div className="chapter-drawer-meta">
                  <strong>{project.title}</strong>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
