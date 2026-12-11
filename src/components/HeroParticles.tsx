'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { projects, type ProjectCategory } from '../data/content';

type HeroParticlesProps = {
  activeCategory: ProjectCategory | null;
};

type Particle = {
  ox: number;
  oy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  isRed: boolean;
  phase: number;
};

export function HeroParticles({ activeCategory }: HeroParticlesProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -9999, y: -9999, active: false });
  const [spotlight, setSpotlight] = useState({ x: 50, y: 40, active: false });

  const categoryPreviews = useMemo(() => {
    const pick = (cat: ProjectCategory) => projects.filter((p) => p.category === cat).slice(0, 3);
    return {
      video: pick('video'),
      graphics: pick('graphics'),
      websites: pick('websites'),
    };
  }, []);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles: Particle[] = [];
    let raf = 0;
    let dead = false;

    const buildParticles = () => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const spacing = width < 720 ? 28 : 26;
      const cols = Math.ceil(width / spacing);
      const rows = Math.ceil(height / spacing);
      particles = [];

      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const ox = (col + 0.5) * spacing + (Math.random() - 0.5) * 10;
          const oy = (row + 0.5) * spacing + (Math.random() - 0.5) * 10;
          particles.push({
            ox,
            oy,
            x: ox,
            y: oy,
            vx: 0,
            vy: 0,
            r: Math.random() < 0.16 ? 2.1 : 1.35,
            isRed: Math.random() < 0.14,
            phase: Math.random() * Math.PI * 2,
          });
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const inside = x >= 0 && x <= rect.width && y >= 0 && y <= rect.height;
      mouseRef.current = { x, y, active: inside };
      if (inside) {
        setSpotlight({
          x: (x / Math.max(1, rect.width)) * 100,
          y: (y / Math.max(1, rect.height)) * 100,
          active: true,
        });
      } else {
        setSpotlight((prev) => (prev.active ? { ...prev, active: false } : prev));
      }
    };

    const onPointerLeave = () => {
      mouseRef.current.active = false;
      setSpotlight((prev) => (prev.active ? { ...prev, active: false } : prev));
    };

    buildParticles();
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);
    window.addEventListener('resize', buildParticles);

    let time = 0;
    const tick = () => {
      if (dead) return;
      time += 0.016;
      ctx.clearRect(0, 0, width, height);

      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;
      const mActive = mouseRef.current.active;
      const repelRadius = width < 720 ? 95 : 145;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        const driftX = Math.sin(time * 0.9 + p.phase) * 2.2;
        const driftY = Math.cos(time * 0.8 + p.phase) * 2.2;
        const targetX = p.ox + driftX;
        const targetY = p.oy + driftY;

        if (mActive) {
          const dx = p.x - mx;
          const dy = p.y - my;
          const dist = Math.hypot(dx, dy);
          if (dist < repelRadius && dist > 0.01) {
            const force = (1 - dist / repelRadius) * 22;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }
        }

        // Spring back to rest
        p.vx += (targetX - p.x) * 0.08;
        p.vy += (targetY - p.y) * 0.08;
        p.vx *= 0.82;
        p.vy *= 0.82;
        p.x += p.vx;
        p.y += p.vy;

        const distFromMouse = mActive ? Math.hypot(p.x - mx, p.y - my) : 999;
        const alpha = mActive && distFromMouse < repelRadius
          ? 0.14 + 0.35 * (distFromMouse / repelRadius)
          : 0.38;

        ctx.fillStyle = p.isRed
          ? `rgba(196, 0, 2, ${alpha})`
          : `rgba(23, 23, 23, ${alpha * 0.72})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
      window.removeEventListener('resize', buildParticles);
    };
  }, []);

  const shownPreviews = activeCategory ? categoryPreviews[activeCategory] : [];

  return (
    <div className="hero-particles-zone" ref={wrapRef} aria-hidden="true">
      <div
        className={`hero-hint-layer ${activeCategory && spotlight.active ? 'is-visible' : ''}`}
        style={{
          ['--spot-x' as string]: `${spotlight.x}%`,
          ['--spot-y' as string]: `${spotlight.y}%`,
        }}
      >
        {shownPreviews.map((project, index) => (
          <div className={`hero-hint-card hero-hint-card-${index}`} key={project.id}>
            <img src={project.cover} alt="" />
            <span>{project.title}</span>
          </div>
        ))}
      </div>
      <canvas className="hero-particles-canvas" ref={canvasRef} />
    </div>
  );
}
