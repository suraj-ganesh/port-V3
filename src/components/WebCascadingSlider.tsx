'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Project } from '../data/content';

type WebCascadingSliderProps = {
  projects: Project[];
  progressRef: React.MutableRefObject<number>;
  activeInView: boolean;
  onOpenProject: (project: Project) => void;
};

const CASCADE_WEIGHTS = [12, 3.2, 1.8, 1.1, 0.7];

export function WebCascadingSlider({
  projects,
  progressRef: _progressRef,
  activeInView,
  onOpenProject,
}: WebCascadingSliderProps) {
  const sliderRef = useRef<HTMLDivElement>(null);
  const activeInViewRef = useRef(activeInView);
  activeInViewRef.current = activeInView;

  const webProjects = useMemo(() => projects.slice(0, 6), [projects]);
  const count = webProjects.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        goNext();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [count]);

  const updateSlider = useCallback((newIndex: number, immediate = false) => {
    if (isAnimating && !immediate) return;
    if (count === 0) return;

    const nextIndex = (newIndex + count) % count;
    if (nextIndex === activeIndex && !immediate) return;

    if (!immediate) setIsAnimating(true);

    const duration = immediate ? 0 : reducedMotion ? 0.3 : 0.75;
    const ease = reducedMotion ? 'power2.out' : 'power3.inOut';

    webProjects.forEach((_, index) => {
      const distance = Math.abs(index - nextIndex);
      const isActive = index === nextIndex;
      const weight = CASCADE_WEIGHTS[distance] ?? CASCADE_WEIGHTS[CASCADE_WEIGHTS.length - 1];
      const direction = index < nextIndex ? -1 : index > nextIndex ? 1 : 0;

      const slideEl = sliderRef.current?.querySelector(`[data-slide-index="${index}"]`) as HTMLElement;
      const imgEl = slideEl?.querySelector('img') as HTMLImageElement;
      const titleEl = slideEl?.querySelector('.slide-title') as HTMLElement;
      const contentEl = slideEl?.querySelector('.slide-content') as HTMLElement;

      if (slideEl) {
        slideEl.classList.toggle('is-active', isActive);
        gsap.to(slideEl, {
          flexGrow: weight,
          duration,
          ease,
          overwrite: 'auto',
        });
      }

      if (imgEl) {
        gsap.to(imgEl, {
          scale: isActive ? 1 : 1.15,
          xPercent: -50 + direction * 8,
          duration,
          ease,
          overwrite: 'auto',
        });
      }

      if (titleEl) {
        gsap.to(titleEl, {
          opacity: isActive ? 1 : 0,
          y: isActive ? 0 : 12,
          duration: immediate ? 0 : reducedMotion ? 0.2 : 0.4,
          delay: isActive && !immediate ? 0.25 : 0,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }

      if (contentEl) {
        gsap.to(contentEl, {
          opacity: isActive ? 1 : 0.6,
          duration: immediate ? 0 : 0.3,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }
    });

    setActiveIndex(nextIndex);

    if (!immediate) {
      setTimeout(() => setIsAnimating(false), duration * 1000 + 50);
    }
  }, [activeIndex, count, webProjects, reducedMotion, isAnimating]);

  const goNext = useCallback(() => {
    updateSlider(activeIndex + 1);
  }, [activeIndex, updateSlider]);

  const goPrev = useCallback(() => {
    updateSlider(activeIndex - 1);
  }, [activeIndex, updateSlider]);

  const handleSlideClick = useCallback((index: number) => {
    if (index !== activeIndex) {
      updateSlider(index);
    } else if (webProjects[index]) {
      onOpenProject(webProjects[index]);
    }
  }, [activeIndex, updateSlider, webProjects, onOpenProject]);

  if (count === 0) return null;

  return (
    <div className="web-cascading-slider" ref={sliderRef} role="region" aria-label="Web projects cascading slider">
      <div className="cascading-track">
        {webProjects.map((project, index) => (
          <button
            key={project.id}
            type="button"
            className={`cascade-slide ${index === activeIndex ? 'is-active' : ''}`}
            data-slide-index={index}
            onClick={() => handleSlideClick(index)}
            style={{ flexGrow: CASCADE_WEIGHTS[Math.abs(index - activeIndex)] ?? CASCADE_WEIGHTS[CASCADE_WEIGHTS.length - 1] }}
            aria-label={project.title}
            aria-current={index === activeIndex ? 'true' : 'false'}
          >
            <div className="cascade-slide-inner">
              <img
                src={project.cover}
                alt={project.alt}
                loading="lazy"
                style={{ transform: 'translateX(-50%)' }}
              />
              <div className="cascade-slide-content">
                <span className="slide-number">{String(index + 1).padStart(2, '0')}</span>
                <h3 className="slide-title" style={{ opacity: index === activeIndex ? 1 : 0, transform: index === activeIndex ? 'translateY(0)' : 'translateY(12px)' }}>
                  {project.title}
                </h3>
                <p className="slide-discipline">{project.discipline}</p>
              </div>
              {index === activeIndex && (
                <div className="cascade-slide-expanded">
                  <p className="expanded-desc">{project.description}</p>
                  <div className="expanded-meta">
                    <div className="meta-item">
                      <span className="meta-label">Role</span>
                      <span className="meta-value">{project.discipline}</span>
                    </div>
                    <div className="meta-item">
                      <span className="meta-label">Year</span>
                      <span className="meta-value">{project.year}</span>
                    </div>
                  </div>
                  {project.href && (
                    <a
                      className="expanded-live-btn"
                      href={project.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                    >
                      VIEW LIVE SITE <ArrowUpRight size={14} />
                    </a>
                  )}
                </div>
              )}
            </div>
          </button>
        ))}
      </div>

      <div className="cascading-controls">
        <button
          type="button"
          className="cascade-nav-btn"
          onClick={goPrev}
          aria-label="Previous project"
          disabled={isAnimating}
        >
          <ChevronLeft size={18} />
        </button>
        <div className="cascade-indicators" aria-label="Project indicators">
          {webProjects.map((_, index) => (
            <button
              key={index}
              type="button"
              className={`cascade-indicator ${index === activeIndex ? 'is-active' : ''}`}
              onClick={() => handleSlideClick(index)}
              aria-label={`Go to ${webProjects[index]?.title || `project ${index + 1}`}`}
              aria-current={index === activeIndex ? 'true' : 'false'}
            />
          ))}
        </div>
        <button
          type="button"
          className="cascade-nav-btn"
          onClick={goNext}
          aria-label="Next project"
          disabled={isAnimating}
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}