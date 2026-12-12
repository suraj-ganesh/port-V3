'use client';

import { ChevronDown, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Project } from '../data/content';
import { HoverNameCursor } from './core/Cursor';
import {
  MorphingDialog,
  MorphingDialogClose,
  MorphingDialogContainer,
  MorphingDialogContent,
  MorphingDialogImage,
  MorphingDialogTrigger,
} from './core/MorphingDialog';

type GraphicsCylinderStageProps = {
  projects: Project[];
  progressRef: React.MutableRefObject<number>;
  activeInView: boolean;
  onOpenProject: (project: Project) => void;
};

const CYLINDER_COUNT = 10;

export function GraphicsCylinderStage({
  projects,
  progressRef,
  activeInView,
  onOpenProject,
}: GraphicsCylinderStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const activeInViewRef = useRef(activeInView);
  activeInViewRef.current = activeInView;

  const [variant, setVariant] = useState<'concave' | 'convex'>('concave');
  const variantRef = useRef(variant);
  variantRef.current = variant;

  const [expanded, setExpanded] = useState(false);
  const [hoveredProject, setHoveredProject] = useState<Project | null>(null);

  const carouselItems = useMemo(() => projects.slice(0, CYLINDER_COUNT), [projects]);

  const dragOffset = useRef(0);
  const currentRotation = useRef(0);
  const dragging = useRef(false);
  const startX = useRef(0);
  const startOffset = useRef(0);
  const movedDist = useRef(0);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setExpanded(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    const ring = ringRef.current;
    if (!stage || !ring) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const count = carouselItems.length;
    const stepDeg = 360 / Math.max(count, 1);

    let raf = 0;
    let dead = false;

    const tick = () => {
      if (dead) return;
      if (activeInViewRef.current || Math.abs(currentRotation.current - (progressRef.current * 300 + dragOffset.current)) > 0.05) {
        const scrollDeg = progressRef.current * 300;
        const targetDeg = scrollDeg + dragOffset.current;
        if (reducedMotion) {
          currentRotation.current = targetDeg;
        } else {
          currentRotation.current += (targetDeg - currentRotation.current) * 0.11;
        }

        const isMobile = window.innerWidth < 720;
        const itemWidth = isMobile ? 168 : 228;
        const radius = Math.round((itemWidth / 2) / Math.tan(Math.PI / Math.max(count, 3)) + (isMobile ? 28 : 54));
        const isConcave = variantRef.current === 'concave';

        ring.style.transform = isConcave
          ? `translateZ(${Math.round(radius * 0.68)}px)`
          : `translateZ(${-radius}px)`;

        cardRefs.current.forEach((card, index) => {
          if (!card) return;
          const baseAngle = index * stepDeg;
          const worldAngle = baseAngle + currentRotation.current;
          const rad = (worldAngle * Math.PI) / 180;
          const cos = Math.cos(rad);

          if (isConcave) {
            card.style.transform = `rotateY(${-worldAngle}deg) translateZ(${-radius}px)`;
            const visibility = Math.max(0, Math.min(1, (cos + 0.15) / 0.65));
            card.style.opacity = String(visibility);
            card.style.pointerEvents = visibility > 0.25 ? 'auto' : 'none';
            card.style.zIndex = String(Math.round((1 - cos) * 100));
          } else {
            card.style.transform = `rotateY(${worldAngle}deg) translateZ(${radius}px)`;
            const visibility = Math.max(0.08, Math.min(1, (cos + 0.45) / 1.1));
            card.style.opacity = String(visibility);
            card.style.pointerEvents = cos > -0.2 ? 'auto' : 'none';
            card.style.zIndex = String(Math.round((cos + 1) * 100));
          }
        });
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
    };
  }, [carouselItems.length, progressRef]);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement | null;
    if (target?.closest('.cylinder-tabs, .project-more, .chapter-drawer, .morphing-container')) return;
    dragging.current = true;
    startX.current = event.clientX;
    startOffset.current = dragOffset.current;
    movedDist.current = 0;
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    const dx = event.clientX - startX.current;
    movedDist.current = Math.max(movedDist.current, Math.abs(dx));
    const dir = variant === 'concave' ? -0.28 : 0.28;
    dragOffset.current = startOffset.current + dx * dir;
  };

  const onPointerUp = () => {
    dragging.current = false;
  };

  const onWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY) && Math.abs(event.deltaX) > 2) {
      dragOffset.current += (variant === 'concave' ? -1 : 1) * event.deltaX * 0.14;
    }
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = 360 / Math.max(carouselItems.length, 1);
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      dragOffset.current += variant === 'concave' ? step : -step;
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      dragOffset.current += variant === 'concave' ? -step : step;
    }
  };

  return (
    <div
      className="graphics-cylinder-stage"
      ref={stageRef}
      tabIndex={0}
      role="region"
      aria-label="Graphics 3D cylinder carousel. Drag, scroll horizontally, or use arrow keys to roll."
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onWheel={onWheel}
      onKeyDown={onKeyDown}
    >
      <div className="cylinder-tabs" role="tablist" aria-label="Cylinder projection">
        <button
          type="button"
          role="tab"
          aria-selected={variant === 'concave'}
          className={`cylinder-tab ${variant === 'concave' ? 'is-active' : ''}`}
          onClick={() => setVariant('concave')}
        >
          Concave
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={variant === 'convex'}
          className={`cylinder-tab ${variant === 'convex' ? 'is-active' : ''}`}
          onClick={() => setVariant('convex')}
        >
          Convex
        </button>
      </div>

      <div className={`cylinder-viewport is-${variant}`} data-cursor-parent>
        {hoveredProject && <HoverNameCursor label={hoveredProject.title} color="#c40002" />}
        <div className="cylinder-ring" ref={ringRef}>
          {carouselItems.map((project, index) => (
            <div
              key={project.id}
              className="cylinder-card"
              ref={(node) => { cardRefs.current[index] = node; }}
              onMouseEnter={() => setHoveredProject(project)}
              onMouseLeave={() => setHoveredProject(null)}
            >
              <MorphingDialog transition={{ duration: 0.3, ease: 'easeInOut' }}>
                <MorphingDialogTrigger className="cylinder-card-trigger">
                  <img src={project.cover} alt={project.alt} loading="lazy" draggable={false} />
                </MorphingDialogTrigger>
                <MorphingDialogContainer>
                  <MorphingDialogContent className="relative">
                    <MorphingDialogImage
                      src={project.cover}
                      alt={project.alt}
                      className="morphing-dialog-image"
                    />
                    <div className="morphing-dialog-caption">
                      <strong>{project.title}</strong>
                      <span>{project.discipline} · {project.year}</span>
                    </div>
                  </MorphingDialogContent>
                  <MorphingDialogClose />
                </MorphingDialogContainer>
              </MorphingDialog>
            </div>
          ))}
        </div>
      </div>

      <div className="cylinder-footer">
        <span className="cylinder-hint">Drag to roll · Click a poster to expand</span>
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
