'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import type { Project } from '../data/content';
import { Play, ChevronDown, X } from 'lucide-react';

type VideoGlassCarouselProps = {
  projects: Project[];
  activeInView: boolean;
  onOpenProject: (project: Project) => void;
};

const CONFIG = {
  panelWidth: 340,
  panelHeight: 460,
  gap: 40,
  ease: 0.08,
  snapDelay: 140,
  edgeZoneWidth: 0.28,
  refraction: 0.075,
  dispersion: 0.035,
  edgeBlur: 0.012,
};

function createSlideTexture(project: Project, width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return Promise.resolve(null);

  // Draw fallback first
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(0, 0, width, height);

  // Load and draw the cover image
  const img = new Image();
  // Don't set crossOrigin for local images
  img.src = project.cover;

  return new Promise<THREE.CanvasTexture>((resolve) => {
    const drawTexture = () => {
      // Draw cover image centered/cropped
      const ia = img.naturalWidth / img.naturalHeight;
      const ba = width / height;
      let dw = width;
      let dh = height;
      let dx = 0;
      let dy = 0;
      if (ia > ba) {
        dw = height * ia;
        dx = (width - dw) / 2;
      } else {
        dh = width / ia;
        dy = (height - dh) / 2;
      }
      ctx.drawImage(img, dx, dy, dw, dh);

      // Dark overlay gradient
      const grad = ctx.createLinearGradient(0, height * 0.5, 0, height);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(0.7, 'rgba(0,0,0,0.45)');
      grad.addColorStop(1, 'rgba(0,0,0,0.85)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Title
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.font = 'bold 28px "SF Pro Display", "Geist Sans", system-ui, sans-serif';
      ctx.textAlign = 'left';
      const maxWidth = width - 64;
      let title = project.title.toUpperCase();
      if (ctx.measureText(title).width > maxWidth) {
        while (ctx.measureText(title + '…').width > maxWidth && title.length > 0) {
          title = title.slice(0, -1);
        }
        title += '…';
      }
      ctx.fillText(title, 32, height - 56);

      // Discipline/year
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.font = '500 14px "SF Pro Display", "Geist Sans", system-ui, sans-serif';
      ctx.fillText(`${project.discipline.toUpperCase()}  •  ${project.year}`, 32, height - 28);

      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.NoColorSpace;
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.anisotropy = 8;
      texture.needsUpdate = true;
      resolve(texture);
    };

    if (img.complete && img.naturalWidth > 0) {
      // Already loaded
      drawTexture();
    } else {
      img.onload = drawTexture;
      img.onerror = () => {
        // Keep fallback, just create texture from it
        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.NoColorSpace;
        texture.needsUpdate = true;
        resolve(texture);
      };
    }
  });
}

export function VideoGlassCarousel({
  projects,
  activeInView,
  onOpenProject,
}: VideoGlassCarouselProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallbackMode, setFallbackMode] = useState(false);
  const [texturesReady, setTexturesReady] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const texturesRef = useRef<THREE.CanvasTexture[]>([]);
  const activeInViewRef = useRef(activeInView);
  activeInViewRef.current = activeInView;

  const carouselProjects = useMemo(() => projects.slice(0, 12), [projects]);
  const extraCount = Math.max(projects.length - carouselProjects.length, 0);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setExpanded(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Preload textures
  useEffect(() => {
    let cancelled = false;
    const loadTextures = async () => {
      const texPromises = carouselProjects.map((p) => createSlideTexture(p, 680, 920));
      const loaded = await Promise.all(texPromises);
      if (!cancelled) {
        texturesRef.current = loaded.filter((t): t is THREE.CanvasTexture => t !== null);
        setTexturesReady(true);
      }
    };
    loadTextures();
    return () => { cancelled = true; };
  }, [carouselProjects]);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas || !texturesReady) return;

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

    const carouselScene = new THREE.Scene();
    carouselScene.background = new THREE.Color('#0b0b0d');

    // Background scene with liquid glass shader (from reference)
    const bgScene = new THREE.Scene();
    const bgCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const bgUniforms = {
      resolution: { value: new THREE.Vector2(1, 1) },
      corePixel: { value: new THREE.Vector2(0.5, 0.5) },
      stageColor: { value: new THREE.Color('#0b0b0d') },
      accentColor: { value: new THREE.Color('#62b884') },
      spin: { value: 0 },
      disp: { value: 0 },
      travel: { value: 0 },
      openAmount: { value: 0 },
      time: { value: 0 },
    };
    const bgVert = `varying vec2 vUv;
      void main(){
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }`;
    const bgFrag = `precision highp float;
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
    const bgGeo = new THREE.PlaneGeometry(2, 2);
    const bgMat = new THREE.ShaderMaterial({
      vertexShader: bgVert,
      fragmentShader: bgFrag,
      uniforms: bgUniforms,
      depthWrite: false,
      depthTest: false,
    });
    bgScene.add(new THREE.Mesh(bgGeo, bgMat));

    const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
    orthoCam.position.z = 10;

    const postScene = new THREE.Scene();
    const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const slotWidth = CONFIG.panelWidth + CONFIG.gap;
    const repeats = 3;
    const panels: { mesh: THREE.Mesh; baseIndex: number }[] = [];
    const planeGeo = new THREE.PlaneGeometry(CONFIG.panelWidth, CONFIG.panelHeight);

    for (let r = 0; r < repeats; r++) {
      texturesRef.current.forEach((tex, i) => {
        const mat = new THREE.MeshBasicMaterial({ map: tex });
        const mesh = new THREE.Mesh(planeGeo, mat);
        carouselScene.add(mesh);
        panels.push({ mesh, baseIndex: r * texturesRef.current.length + i });
      });
    }

    const totalPoolWidth = panels.length * slotWidth;

    const renderTarget = new THREE.WebGLRenderTarget(1, 1, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
    });

    const glassMaterial = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: renderTarget.texture },
        uTime: { value: 0 },
        uVelocity: { value: 0 },
        uEdgeZone: { value: CONFIG.edgeZoneWidth },
        uRefraction: { value: CONFIG.refraction },
        uDispersion: { value: CONFIG.dispersion },
        uEdgeBlur: { value: CONFIG.edgeBlur },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D tDiffuse;
        uniform float uTime;
        uniform float uVelocity;
        uniform float uEdgeZone;
        uniform float uRefraction;
        uniform float uDispersion;
        uniform float uEdgeBlur;

        varying vec2 vUv;

        void main() {
          float distFromCenter = abs(vUv.x - 0.5) * 2.0;
          float startEdge = 1.0 - (uEdgeZone * 2.0);
          float edgeMask = smoothstep(startEdge, 1.0, distFromCenter);

          if (edgeMask <= 0.001) {
            gl_FragColor = texture2D(tDiffuse, vUv);
            return;
          }

          float sideDir = sign(vUv.x - 0.5);
          float wave = sin(vUv.y * 10.0 + uTime * 2.2) * 0.004
                     + cos(vUv.y * 18.0 - uTime * 1.6) * 0.002;

          float velBoost = 1.0 + min(abs(uVelocity) * 0.015, 0.8);
          float curve = pow(edgeMask, 1.8);

          vec2 refractOffset = vec2(
            sideDir * curve * uRefraction * velBoost + wave * curve,
            (vUv.y - 0.5) * curve * uRefraction * 0.35
          );

          vec3 col = vec3(0.0);
          float samples = 5.0;
          for (float i = -2.0; i <= 2.0; i += 1.0) {
            float blurStep = (i / 2.0) * uEdgeBlur * curve;
            vec2 sampleUv = vUv - refractOffset + vec2(blurStep, blurStep * 0.5);

            float r = texture2D(tDiffuse, sampleUv - refractOffset * uDispersion * 10.0).r;
            float g = texture2D(tDiffuse, sampleUv).g;
            float b = texture2D(tDiffuse, sampleUv + refractOffset * uDispersion * 10.0).b;
            col += vec3(r, g, b);
          }
          col /= samples;

          float outerFade = smoothstep(1.0, 0.88, distFromCenter);
          vec3 bg = vec3(0.043, 0.043, 0.051);
          col = mix(bg, col, outerFade);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    const postQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), glassMaterial);
    postScene.add(postQuad);

    let currentScroll = 0;
    let targetScroll = 0;
    let isDragging = false;
    let lastX = 0;
    let snapTimeout: ReturnType<typeof setTimeout> | null = null;
    let W = 1;
    let H = 1;

    function scheduleSnap() {
      if (snapTimeout) clearTimeout(snapTimeout);
      snapTimeout = setTimeout(() => {
        if (!isDragging) {
          const nearestSlot = Math.round(targetScroll / slotWidth);
          targetScroll = nearestSlot * slotWidth;
        }
      }, CONFIG.snapDelay);
    }

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      W = Math.max(1, rect.width);
      H = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(W, H);
      renderTarget.setSize(W * dpr, H * dpr);
      // Update orthoCam to match stage dimensions (world coordinates)
      orthoCam.left = -W / 2;
      orthoCam.right = W / 2;
      orthoCam.top = H / 2;
      orthoCam.bottom = -H / 2;
      orthoCam.updateProjectionMatrix();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!activeInViewRef.current) return;
      isDragging = true;
      lastX = e.clientX;
      if (snapTimeout) clearTimeout(snapTimeout);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging || !activeInViewRef.current) return;
      const delta = e.clientX - lastX;
      lastX = e.clientX;
      targetScroll -= delta * 1.35;
    };

    const onPointerUp = () => {
      if (!isDragging) return;
      isDragging = false;
      scheduleSnap();
    };

    const onWheel = (e: WheelEvent) => {
      if (!activeInViewRef.current) return;
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      targetScroll += delta * 0.85;
      scheduleSnap();
    };

    const onClick = (e: MouseEvent) => {
      if (!activeInViewRef.current) return;
      if (isDragging) return;
      
      const rect = stage.getBoundingClientRect();
      const mouse = new THREE.Vector2();
      mouse.x = ((e.clientX - rect.left) / W) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / H) * 2 + 1;
      
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(mouse, orthoCam);
      
      const meshes = panels.map(p => p.mesh);
      const intersects = raycaster.intersectObjects(meshes, false);
      
      if (intersects.length > 0) {
        const hitMesh = intersects[0].object;
        const panel = panels.find(p => p.mesh === hitMesh);
        if (panel) {
          const projectIndex = panel.baseIndex % carouselProjects.length;
          const project = carouselProjects[projectIndex];
          if (project) onOpenProject(project);
        }
      }
    };

    stage.addEventListener('pointerdown', onPointerDown);
    stage.addEventListener('click', onClick);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    stage.addEventListener('wheel', onWheel, { passive: true });

    const ro = new ResizeObserver(resize);
    ro.observe(stage);
    resize();

    const clock = new THREE.Clock();
    let raf = 0;
    let dead = false;

    const tick = () => {
      if (dead) return;
      const elapsed = clock.getElapsedTime();
      const prevScroll = currentScroll;
      currentScroll += (targetScroll - currentScroll) * CONFIG.ease;
      const velocity = currentScroll - prevScroll;

      panels.forEach((panel) => {
        let rawX = panel.baseIndex * slotWidth - currentScroll;
        let wrappedX = ((rawX + totalPoolWidth / 2) % totalPoolWidth + totalPoolWidth) % totalPoolWidth - totalPoolWidth / 2;
        panel.mesh.position.x = wrappedX;
        panel.mesh.visible = true;
      });

      glassMaterial.uniforms.uTime.value = elapsed;
      glassMaterial.uniforms.uVelocity.value = velocity;

      // Debug: log first few panel positions on first few frames
      if (elapsed < 0.1) {
        console.log('VideoCarousel tick:', {
          elapsed,
          W, H,
          panels: panels.length,
          firstPanelX: panels[0]?.mesh?.position?.x,
          cameraLeft: orthoCam.left,
          cameraRight: orthoCam.right,
          cameraTop: orthoCam.top,
          cameraBottom: orthoCam.bottom,
          cameraPos: orthoCam.position,
          renderTargetSize: { w: renderTarget.width, h: renderTarget.height },
        });
      }

      if (activeInViewRef.current) {
        // Render background first
        renderer.setRenderTarget(renderTarget);
        renderer.render(bgScene, bgCam);

        // Render carousel on top
        renderer.render(carouselScene, orthoCam);

        renderer.setRenderTarget(null);
        renderer.render(postScene, postCam);
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);

    // Debug: expose for inspection
    if (typeof window !== 'undefined') {
      (window as any).__VIDEO_CAROUSEL_DEBUG__ = {
        activeInView: activeInViewRef.current,
        texturesReady,
        panels: panels.length,
        currentScroll,
        targetScroll,
        tick: () => tick(),
      };
    }

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      stage.removeEventListener('pointerdown', onPointerDown);
      stage.removeEventListener('click', onClick);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      stage.removeEventListener('wheel', onWheel);
      panels.forEach((p) => {
        p.mesh.geometry.dispose();
        (p.mesh.material as THREE.Material).dispose();
      });
      planeGeo.dispose();
      glassMaterial.dispose();
      renderTarget.dispose();
      renderer.dispose();
    };
  }, [texturesReady, carouselProjects, activeInView]);

  return (
    <div className="video-glass-carousel" ref={stageRef} role="region" aria-label="Video projects carousel">
      {!fallbackMode && texturesReady ? (
        <>
          <canvas className="video-glass-canvas" ref={canvasRef} />
          <div className="sr-only">
            {carouselProjects.map((project) => (
              <button key={project.id} type="button" onClick={() => onOpenProject(project)}>
                Play {project.title}
              </button>
            ))}
          </div>
          <div className="video-see-more-wrap">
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
          {carouselProjects.map((project) => (
            <button
              className="video-fallback-card"
              type="button"
              key={project.id}
              onClick={() => onOpenProject(project)}
              onMouseEnter={() => {
                document.body.dataset.cursorLabel = project.title;
                document.body.dataset.cursorTone = 'red';
              }}
              onMouseLeave={() => {
                delete document.body.dataset.cursorLabel;
                delete document.body.dataset.cursorTone;
              }}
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