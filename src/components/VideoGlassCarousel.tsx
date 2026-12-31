'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Project } from '../data/content';
import { Play, ChevronDown, X, ChevronLeft, ChevronRight } from 'lucide-react';

type VideoGlassCarouselProps = {
  projects: Project[];
  activeInView: boolean;
  onOpenProject: (project: Project) => void;
};

const GAP = 16;

function usePerView() {
  const get = () => {
    if (typeof window === 'undefined') return 3;
    if (window.innerWidth <= 640) return 1;
    if (window.innerWidth <= 1024) return 2;
    return 3;
  };
  const [perView, setPerView] = useState(get);
  useEffect(() => {
    const onResize = () => setPerView(get());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return perView;
}

export function VideoGlassCarousel({
  projects,
  activeInView,
  onOpenProject,
}: VideoGlassCarouselProps) {
  const [expanded, setExpanded] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [step, setStep] = useState(0);

  const trackRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

  const targetScrollRef = useRef(0);
  const currentScrollRef = useRef(0);
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef(0);
  const scrollStartRef = useRef(0);
  const dragMovedRef = useRef(false);
  const capturedRef = useRef(false);

  const carouselProjects = useMemo(() => projects.slice(0, 12), [projects]);
  const extraCount = Math.max(projects.length - carouselProjects.length, 0);
  const count = carouselProjects.length;
  const perView = usePerView();

  // Create a 3x array of projects to enable seamless infinite horizontal scrolling/dragging
  const tripleProjects = useMemo(
    () => [...carouselProjects, ...carouselProjects, ...carouselProjects],
    [carouselProjects]
  );

  const oneSetWidth = count * step;

  // Measure the viewport to calculate step size
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const measure = () => {
      const width = el.clientWidth;
      const slideWidth = (width - GAP * (perView - 1)) / perView;
      setStep(slideWidth + GAP);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [perView]);

  // Main animation loop: smooth lerp + horizontal infinite wrap + mouse drag & wheel update
  useEffect(() => {
    let animId: number;
    const tick = () => {
      // Auto-drift right to left when not dragging or hovering
      if (!isDraggingRef.current && activeInView && !hovered && !expanded && oneSetWidth > 0) {
        targetScrollRef.current += 0.75;
      }

      // Smooth lerp
      currentScrollRef.current += (targetScrollRef.current - currentScrollRef.current) * 0.1;

      // Infinite seamless loop wrap
      if (oneSetWidth > 0) {
        while (currentScrollRef.current >= oneSetWidth) {
          currentScrollRef.current -= oneSetWidth;
          targetScrollRef.current -= oneSetWidth;
        }
        while (currentScrollRef.current < 0) {
          currentScrollRef.current += oneSetWidth;
          targetScrollRef.current += oneSetWidth;
        }
      }

      if (trackRef.current && oneSetWidth > 0) {
        trackRef.current.style.transform = `translate3d(-${currentScrollRef.current + oneSetWidth}px, 0, 0)`;
      }

      animId = requestAnimationFrame(tick);
    };
    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [oneSetWidth, activeInView, hovered, expanded]);

  // Pointer/Mouse Drag Handlers
  const onPointerDown = (e: React.PointerEvent) => {
    isDraggingRef.current = true;
    dragStartRef.current = e.clientX;
    scrollStartRef.current = targetScrollRef.current;
    dragMovedRef.current = false;
    capturedRef.current = false;
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    const deltaX = e.clientX - dragStartRef.current;
    if (Math.abs(deltaX) > 4) {
      dragMovedRef.current = true;
      if (!capturedRef.current && viewportRef.current) {
        try {
          viewportRef.current.setPointerCapture(e.pointerId);
          capturedRef.current = true;
        } catch {
          // ignore
        }
      }
    }
    targetScrollRef.current = scrollStartRef.current - deltaX;
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (isDraggingRef.current) {
      isDraggingRef.current = false;
      if (capturedRef.current && viewportRef.current) {
        try {
          viewportRef.current.releasePointerCapture(e.pointerId);
        } catch {
          // ignore if already released
        }
        capturedRef.current = false;
      }
    }
  };

  // Wheel Handler: Mouse wheel scroll moves videos sideways
  const onWheel = (e: React.WheelEvent) => {
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) > 1) {
      targetScrollRef.current += delta * 1.1;
    }
  };

  const goNext = useCallback(() => {
    if (step > 0) {
      targetScrollRef.current += step * perView;
    }
  }, [step, perView]);

  const goPrev = useCallback(() => {
    if (step > 0) {
      targetScrollRef.current -= step * perView;
    }
  }, [step, perView]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') goNext();
      else if (event.key === 'ArrowLeft') goPrev();
      else if (event.key === 'Escape') setExpanded(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev]);

  return (
    <div className="video-glass-carousel" role="region" aria-label="Video projects carousel">
      <div
        className="video-carousel-viewport"
        ref={viewportRef}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onWheel={onWheel}
      >
        <div className="video-carousel-track" ref={trackRef}>
          {tripleProjects.map((project, i) => {
            const slideWidth =
              perView > 0 ? `calc((100% - ${GAP * (perView - 1)}px) / ${perView})` : '100%';
            return (
              <button
                key={`${project.id}-${i}`}
                type="button"
                className="video-carousel-slide"
                style={{ flex: `0 0 ${slideWidth}` }}
                onClick={(e) => {
                  if (dragMovedRef.current) {
                    e.preventDefault();
                    e.stopPropagation();
                    return;
                  }
                  // Force open project modal
                  onOpenProject(project);
                }}
                onMouseEnter={() => {
                  document.body.dataset.cursorLabel = project.title;
                  document.body.dataset.cursorTone = 'red';
                }}
                onMouseLeave={() => {
                  delete document.body.dataset.cursorLabel;
                  delete document.body.dataset.cursorTone;
                }}
                aria-label={`Play ${project.title}`}
              >
                <img
                  src={project.cover}
                  alt={project.alt}
                  loading={i < perView + 2 ? 'eager' : 'lazy'}
                  draggable={false}
                />
                <span className="video-slide-play" onClick={(e) => { e.stopPropagation(); onOpenProject(project); }}>
                  <Play size={14} fill="currentColor" />
                </span>
                <span className="video-slide-meta">
                  <strong>{project.title}</strong>
                  <em>
                    {project.discipline} · {project.year}
                  </em>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="video-carousel-controls">
        <button
          type="button"
          className="video-carousel-nav video-carousel-prev"
          onClick={goPrev}
          aria-label="Previous projects"
        >
          <ChevronLeft size={20} />
        </button>

        {extraCount > 0 && (
          <div className="video-see-more-wrap is-static">
            <button
              className="project-more"
              type="button"
              onClick={() => setExpanded(true)}
              aria-expanded={expanded}
            >
              SEE MORE
              <ChevronDown size={15} aria-hidden="true" />
            </button>
          </div>
        )}

        <button
          type="button"
          className="video-carousel-nav video-carousel-next"
          onClick={goNext}
          aria-label="Next projects"
        >
          <ChevronRight size={20} />
        </button>
      </div>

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
                  <span className="project-launch">
                    <Play size={14} fill="currentColor" />
                  </span>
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
