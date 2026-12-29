'use client';

import { ChevronDown, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Project } from '../data/content';
import { Portal } from './core/Portal';

type GraphicsCylinderStageProps = {
  projects: Project[];
  progressRef: React.MutableRefObject<number>;
  activeInView: boolean;
  onOpenProject: (project: Project) => void;
};

type Slot = {
  x: number;
  y: number;
  w: number;
  ratio: number;
  z: number;
  rot: number;
};

type ActiveState = {
  project: Project;
  index: number;
  from: { left: number; top: number; width: number; height: number };
  to: { left: number; top: number; width: number; height: number };
  aspect: number;
};

const SLOTS: Slot[] = [
  { x: 16, y: 26, w: 176, ratio: 4 / 5, z: 2, rot: -8 },
  { x: 28, y: 58, w: 168, ratio: 4 / 5, z: 5, rot: 7 },
  { x: 38, y: 30, w: 190, ratio: 4 / 5, z: 7, rot: -3 },
  { x: 49, y: 66, w: 166, ratio: 4 / 5, z: 6, rot: 10 },
  { x: 56, y: 28, w: 178, ratio: 4 / 5, z: 4, rot: 4 },
  { x: 66, y: 56, w: 194, ratio: 4 / 5, z: 8, rot: -6 },
  { x: 78, y: 28, w: 170, ratio: 4 / 5, z: 3, rot: 8 },
  { x: 84, y: 62, w: 176, ratio: 4 / 5, z: 6, rot: -5 },
  { x: 12, y: 72, w: 152, ratio: 4 / 5, z: 1, rot: -13 },
  { x: 44, y: 16, w: 154, ratio: 4 / 5, z: 1, rot: 11 },
  { x: 70, y: 78, w: 156, ratio: 4 / 5, z: 2, rot: 5 },
  { x: 90, y: 44, w: 152, ratio: 4 / 5, z: 2, rot: -10 },
];

const slotForIndex = (index: number): Slot => {
  if (index < SLOTS.length) return SLOTS[index];
  const col = index % 6;
  const row = Math.floor(index / 6);
  return {
    x: 14 + col * 14,
    y: 28 + row * 28,
    w: 160,
    ratio: 4 / 5,
    z: (index % 5) + 1,
    rot: ((index * 7) % 21) - 10,
  };
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const computeTarget = (aspect: number) => {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const mobile = vw < 860;
  const pad = mobile ? 16 : 28;
  const gap = mobile ? 18 : 36;
  const infoW = mobile ? 0 : clamp(vw * 0.26, 260, 380);

  const maxW = mobile ? vw - pad * 2 : vw - pad * 2 - infoW - gap;
  const maxH = mobile ? vh * 0.62 : vh - pad * 2;

  let width = maxW;
  let height = width / aspect;
  if (height > maxH) {
    height = maxH;
    width = height * aspect;
  }
  if (width > maxW) {
    width = maxW;
    height = width / aspect;
  }

  const totalW = mobile ? width : width + gap + infoW;
  const left = mobile ? (vw - width) / 2 : (vw - totalW) / 2;
  const top = mobile ? pad + Math.max(0, (maxH - height) / 2) : (vh - height) / 2;

  return {
    image: { left, top, width, height },
    info: mobile
      ? { left: pad, top: top + height + gap, width: vw - pad * 2 }
      : { left: left + width + gap, top, width: infoW, height },
  };
};

export function GraphicsCylinderStage({
  projects,
  onOpenProject,
}: GraphicsCylinderStageProps) {
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const imgRefs = useRef<Array<HTMLImageElement | null>>([]);
  const closeTimerRef = useRef<number | null>(null);

  const [active, setActive] = useState<ActiveState | null>(null);
  const [phase, setPhase] = useState<'idle' | 'enter' | 'open' | 'leave'>('idle');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);

  const pileProjects = useMemo(() => projects.slice(0, 12), [projects]);

  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const resetRepulsion = useCallback(() => {
    itemRefs.current.forEach((el) => {
      if (!el) return;
      el.style.setProperty('--push-x', '0px');
      el.style.setProperty('--push-y', '0px');
    });
  }, []);

  const applyRepulsion = useCallback((hoveredIndex: number) => {
    const hovered = itemRefs.current[hoveredIndex];
    if (!hovered) return;
    const hoveredRect = hovered.getBoundingClientRect();
    const hx = hoveredRect.left + hoveredRect.width / 2;
    const hy = hoveredRect.top + hoveredRect.height / 2;

    itemRefs.current.forEach((el, index) => {
      if (!el) return;
      if (index === hoveredIndex) {
        el.style.setProperty('--push-x', '0px');
        el.style.setProperty('--push-y', '0px');
        return;
      }
      const rect = el.getBoundingClientRect();
      const px = rect.left + rect.width / 2;
      const py = rect.top + rect.height / 2;
      const dx = px - hx;
      const dy = py - hy;
      const dist = Math.hypot(dx, dy) || 1;
      const maxRadius = 380;
      if (dist < maxRadius) {
        const force = (1 - dist / maxRadius) * 26;
        el.style.setProperty('--push-x', `${((dx / dist) * force).toFixed(2)}px`);
        el.style.setProperty('--push-y', `${((dy / dist) * force).toFixed(2)}px`);
      } else {
        el.style.setProperty('--push-x', '0px');
        el.style.setProperty('--push-y', '0px');
      }
    });
  }, []);

  const openPoster = (project: Project, index: number) => {
    if (phase === 'leave') {
      clearCloseTimer();
    }
    const sourceEl = itemRefs.current[index];
    const imgEl = imgRefs.current[index];
    if (!sourceEl) return;

    const rect = sourceEl.getBoundingClientRect();
    const naturalW = imgEl?.naturalWidth || 4;
    const naturalH = imgEl?.naturalHeight || 5;
    const aspect = naturalW / naturalH || 4 / 5;
    const target = computeTarget(aspect);

    setHoveredId(null);
    resetRepulsion();
    setActive({
      project,
      index,
      from: { left: rect.left, top: rect.top, width: rect.width, height: rect.height },
      to: target.image,
      aspect,
    });
    setPhase('enter');

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setPhase('open');
      });
    });
  };

  const closePoster = useCallback(() => {
    if (!active || phase === 'leave') return;
    // refresh source rect in case layout shifted
    const sourceEl = itemRefs.current[active.index];
    if (sourceEl) {
      const rect = sourceEl.getBoundingClientRect();
      setActive((prev) => (prev ? {
        ...prev,
        from: { left: rect.left, top: rect.top, width: rect.width, height: rect.height },
      } : prev));
    }
    setPhase('leave');
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setActive(null);
      setPhase('idle');
      closeTimerRef.current = null;
    }, 520);
  }, [active, phase]);

  useEffect(() => {
    if (!active) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closePoster();
    };
    const onResize = () => {
      // keep open poster fitted on resize
      setActive((prev) => {
        if (!prev) return prev;
        return { ...prev, to: computeTarget(prev.aspect).image };
      });
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [active, closePoster]);

  useEffect(() => () => clearCloseTimer(), []);

  useEffect(() => {
    if (!active) return;
    const prev = document.body.style.overflow;
    // don't lock scroll fully; but avoid awkward jump? we'll leave as-is
    return () => {
      document.body.style.overflow = prev;
    };
  }, [active]);

  const activeTarget = active ? computeTarget(active.aspect) : null;
  const activeRect = active ? (phase === 'open' ? active.to : active.from) : null;
  const showOverlay = !!active;

  return (
    <div className="graphics-pile-stage">
      <div className="graphics-pile-topline">
        <p className="graphics-pile-hint">
          A scattered archive of posters <span aria-hidden="true">—</span> hover to peek, click to open.
        </p>
      </div>

      <div className={`graphics-pile-canvas ${hoveredId ? 'has-hover' : ''} ${active ? 'has-active' : ''}`}>
        {pileProjects.map((project, index) => {
          const slot = slotForIndex(index);
          const isActive = active?.project.id === project.id;
          const isHovered = hoveredId === project.id;
          return (
            <button
              key={project.id}
              ref={(node) => { itemRefs.current[index] = node; }}
              type="button"
              className={`graphics-poster ${isActive ? 'is-active-source' : ''} ${isHovered ? 'is-hovered' : ''}`}
              style={{
                '--x': `${slot.x}%`,
                '--y': `${slot.y}%`,
                '--w': `${slot.w}px`,
                '--ratio': `${slot.ratio}`,
                '--z': slot.z,
                '--rot': `${slot.rot}deg`,
              } as React.CSSProperties}
              aria-label={`Open poster: ${project.title}`}
              aria-pressed={isActive}
              onMouseEnter={() => {
                if (active) return;
                setHoveredId(project.id);
                applyRepulsion(index);
              }}
              onMouseLeave={() => {
                setHoveredId((current) => (current === project.id ? null : current));
                resetRepulsion();
              }}
              onFocus={() => {
                if (active) return;
                setHoveredId(project.id);
              }}
              onBlur={() => setHoveredId((current) => (current === project.id ? null : current))}
              onClick={() => {
                if (active?.project.id === project.id) {
                  closePoster();
                  return;
                }
                openPoster(project, index);
              }}
            >
              <span className="graphics-poster-frame">
                <img
                  ref={(node) => { imgRefs.current[index] = node; }}
                  src={project.cover}
                  alt={project.alt}
                  loading="lazy"
                  draggable={false}
                />
              </span>
              <span className="graphics-poster-meta" aria-hidden="true">
                <span className="graphics-poster-index">{String(index + 1).padStart(2, '0')}</span>
                <span className="graphics-poster-title">{project.title}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="graphics-pile-footer">
        <span className="graphics-pile-count">{pileProjects.length} posters on the table</span>
        <button
          className="project-more graphics-see-more"
          type="button"
          onClick={() => setExpanded(true)}
          aria-expanded={expanded}
        >
          SEE MORE
          <ChevronDown size={15} aria-hidden="true" />
        </button>
      </div>

      {showOverlay && active && activeRect && activeTarget && (
        <Portal>
        <div className={`graphics-lightbox ${phase === 'open' ? 'is-open' : ''} ${phase === 'leave' ? 'is-leaving' : ''}`} aria-hidden={false}>
          <button
            type="button"
            className="graphics-lightbox-backdrop"
            aria-label="Close poster preview"
            onClick={closePoster}
          />
          <img
            className="graphics-lightbox-image"
            src={active.project.cover}
            alt={active.project.alt}
            draggable={false}
            style={{
              left: `${activeRect.left}px`,
              top: `${activeRect.top}px`,
              width: `${activeRect.width}px`,
              height: `${activeRect.height}px`,
            }}
            onClick={closePoster}
          />
          <aside
            className="graphics-lightbox-info"
            style={{
              left: `${activeTarget.info.left}px`,
              top: `${activeTarget.info.top}px`,
              width: `${activeTarget.info.width}px`,
            }}
            aria-live="polite"
          >
            <p className="graphics-poster-info-kicker">{active.project.discipline} / {active.project.year}</p>
            <h4>{active.project.title}</h4>
            <p className="graphics-poster-info-desc">{active.project.description}</p>
            <div className="graphics-lightbox-actions">
              <button type="button" className="graphics-poster-close" onClick={closePoster}>
                Close <X size={14} aria-hidden="true" />
              </button>
              <span className="graphics-lightbox-counter">{String(active.index + 1).padStart(2, '0')} / {String(pileProjects.length).padStart(2, '0')}</span>
            </div>
          </aside>
        </div>
        </Portal>
      )}

      {expanded && (
        <div className="chapter-drawer chapter-drawer-graphics" role="dialog" aria-label="All graphic design posters">
          <div className="chapter-drawer-bar">
            <h4>All {projects.length} Graphic Works</h4>
            <button className="chapter-drawer-close" type="button" onClick={() => setExpanded(false)}>
              CLOSE <X size={15} aria-hidden="true" />
            </button>
          </div>
          <div className="chapter-drawer-grid chapter-drawer-grid-graphics">
            {projects.map((project) => (
              <button
                className="chapter-drawer-card"
                type="button"
                key={project.id}
                onClick={() => onOpenProject(project)}
              >
                <div className="chapter-drawer-thumb is-poster">
                  <img src={project.cover} alt={project.alt} loading="lazy" />
                </div>
                <div className="chapter-drawer-meta">
                  <span>{project.discipline}</span>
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
