'use client';

import { useEffect, useMemo, useRef } from 'react';
import { projects, type ProjectCategory } from '../data/content';

type HeroRevealProps = {
  activeCategory: ProjectCategory | null;
};

export function HeroReveal({ activeCategory }: HeroRevealProps) {
  const wrapRef = useRef<HTMLDivElement>(null);

  const zones = useMemo(() => ({
    video: projects.filter((project) => project.category === 'video').slice(0, 3),
    graphics: projects.filter((project) => project.category === 'graphics').slice(0, 3),
    websites: projects.filter((project) => project.category === 'websites').slice(0, 3),
  }), []);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || !window.matchMedia('(pointer: fine)').matches) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const target = { x: -9999, y: -9999, active: false };
    const current = { x: -9999, y: -9999 };
    let raf = 0;
    let dead = false;

    const tick = () => {
      if (dead) return;
      if (target.active) {
        if (current.x < -9000) {
          current.x = target.x;
          current.y = target.y;
        } else if (reducedMotion) {
          current.x = target.x;
          current.y = target.y;
        } else {
          // Liquid trailing lag: the reveal blob chases the cursor with inertia.
          current.x += (target.x - current.x) * 0.16;
          current.y += (target.y - current.y) * 0.16;
        }
        wrap.style.setProperty('--reveal-x', `${current.x}px`);
        wrap.style.setProperty('--reveal-y', `${current.y}px`);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const updateReveal = (event: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const inside = x >= 0 && x <= rect.width && y >= 0 && y <= rect.height;

      wrap.dataset.revealActive = inside ? 'true' : 'false';
      target.active = inside;
      if (inside) {
        target.x = x;
        target.y = y;
      } else {
        current.x = -9999;
        current.y = -9999;
      }
    };

    const hideReveal = () => {
      wrap.dataset.revealActive = 'false';
      target.active = false;
      current.x = -9999;
      current.y = -9999;
    };

    window.addEventListener('pointermove', updateReveal, { passive: true });
    document.addEventListener('mouseleave', hideReveal);
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', updateReveal);
      document.removeEventListener('mouseleave', hideReveal);
    };
  }, []);

  return (
    <div className="hero-reveal" ref={wrapRef} data-reveal-active="false" aria-hidden="true">
      <div className={`hero-reveal-stage ${activeCategory ? `is-focus-${activeCategory}` : ''}`}>
        <div className="hero-reveal-zone hero-zone-video">
          {zones.video.map((project, index) => (
            <div className={`hero-reveal-card hero-reveal-card-${index}`} key={project.id}>
              <img src={project.cover} alt="" loading="eager" />
              <span>{project.title}</span>
            </div>
          ))}
        </div>

        <div className="hero-reveal-zone hero-zone-graphics">
          {zones.graphics.map((project, index) => (
            <div className={`hero-reveal-card hero-reveal-card-${index}`} key={project.id}>
              <img src={project.cover} alt="" loading="eager" />
              <span>{project.title}</span>
            </div>
          ))}
        </div>

        <div className="hero-reveal-zone hero-zone-websites">
          {zones.websites.map((project, index) => (
            <div className={`hero-reveal-card hero-reveal-card-${index}`} key={project.id}>
              <img src={project.cover} alt="" loading="eager" />
              <span>{project.title}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="hero-reveal-veil" />
    </div>
  );
}
