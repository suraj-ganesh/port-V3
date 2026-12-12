'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { categoryCopy, projects, type Project, type ProjectCategory } from '../data/content';
import { GraphicsCylinderStage } from './GraphicsCylinderStage';
import { VideoRibbonStage } from './VideoRibbonStage';
import { WebVortexStage } from './WebVortexStage';

type Props = { onOpenProject: (project: Project) => void };

const categories: ProjectCategory[] = ['video', 'graphics', 'websites'];

const clamp = (value: number, min = 0, max = 1) => Math.min(Math.max(value, min), max);

export function ProjectStack({ onOpenProject }: Props) {
  const stackRef = useRef<HTMLDivElement>(null);
  const videoTrackRef = useRef<HTMLDivElement>(null);
  const graphicsTrackRef = useRef<HTMLDivElement>(null);
  const webTrackRef = useRef<HTMLDivElement>(null);

  const videoCardRef = useRef<HTMLDivElement>(null);
  const graphicsCardRef = useRef<HTMLDivElement>(null);
  const webCardRef = useRef<HTMLDivElement>(null);

  const videoProgressRef = useRef(0);
  const graphicsProgressRef = useRef(0);
  const webProgressRef = useRef(0);

  const [inView, setInView] = useState({ video: false, graphics: false, web: false });

  const grouped = useMemo(() => ({
    video: projects.filter((project) => project.category === 'video'),
    graphics: projects.filter((project) => project.category === 'graphics'),
    websites: projects.filter((project) => project.category === 'websites'),
  }), []);

  useEffect(() => {
    const stack = stackRef.current;
    const videoTrack = videoTrackRef.current;
    const graphicsTrack = graphicsTrackRef.current;
    const webTrack = webTrackRef.current;
    if (!stack || !videoTrack || !graphicsTrack || !webTrack) return;

    const updateProgress = () => {
      const vh = Math.max(1, window.innerHeight);

      const calcTrackProgress = (track: HTMLDivElement) => {
        const rect = track.getBoundingClientRect();
        const runway = Math.max(1, track.offsetHeight - vh);
        return clamp(-rect.top / runway);
      };

      const calcOverlap = (nextTrack: HTMLDivElement) => {
        const rect = nextTrack.getBoundingClientRect();
        return clamp((vh - rect.top) / vh);
      };

      videoProgressRef.current = calcTrackProgress(videoTrack);
      graphicsProgressRef.current = calcTrackProgress(graphicsTrack);
      webProgressRef.current = calcTrackProgress(webTrack);

      const videoOverlap = calcOverlap(graphicsTrack);
      const graphicsOverlap = calcOverlap(webTrack);

      if (videoCardRef.current) {
        const scale = 1 - videoOverlap * 0.055;
        const opacity = 1 - videoOverlap * 0.4;
        const y = -videoOverlap * 16;
        videoCardRef.current.style.transform = `translate3d(0, ${y}px, 0) scale(${scale})`;
        videoCardRef.current.style.opacity = String(opacity);
      }

      if (graphicsCardRef.current) {
        const scale = 1 - graphicsOverlap * 0.055;
        const opacity = 1 - graphicsOverlap * 0.4;
        const y = -graphicsOverlap * 16;
        graphicsCardRef.current.style.transform = `translate3d(0, ${y}px, 0) scale(${scale})`;
        graphicsCardRef.current.style.opacity = String(opacity);
      }

      const stackRect = stack.getBoundingClientRect();
      void stackRect;
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, []);

  useEffect(() => {
    const entries: Array<[HTMLDivElement | null, 'video' | 'graphics' | 'web']> = [
      [videoTrackRef.current, 'video'],
      [graphicsTrackRef.current, 'graphics'],
      [webTrackRef.current, 'web'],
    ];

    const observer = new IntersectionObserver(
      (records) => {
        setInView((prev) => {
          const next = { ...prev };
          records.forEach((record) => {
            const match = entries.find(([el]) => el === record.target);
            if (match) next[match[1]] = record.isIntersecting;
          });
          return next;
        });
      },
      { rootMargin: '180px 0px' },
    );

    entries.forEach(([el]) => {
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const scrollToChapter = (category: ProjectCategory) => {
    const map: Record<ProjectCategory, HTMLDivElement | null> = {
      video: videoTrackRef.current,
      graphics: graphicsTrackRef.current,
      websites: webTrackRef.current,
    };
    const track = map[category];
    if (!track) return;
    const top = track.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + 2, behavior: 'smooth' });
  };

  useEffect(() => {
    const handleHeroCategory = (event: Event) => {
      const category = (event as CustomEvent<ProjectCategory>).detail;
      if (categories.includes(category)) {
        scrollToChapter(category);
      }
    };
    window.addEventListener('portfolio:category', handleHeroCategory);
    return () => window.removeEventListener('portfolio:category', handleHeroCategory);
  }, []);

  const renderChapterHeader = (category: ProjectCategory) => {
    const content = categoryCopy[category];
    return (
      <header className="work-chapter-header">
        <h3>{content.title}</h3>
      </header>
    );
  };

  return (
    <div className="work-stack" ref={stackRef}>
      {/* Chapter 01: Video File (Ribbon -> 4x2 Grid + See More) */}
      <div className="work-chapter-track work-chapter-track--video" ref={videoTrackRef} data-category="video">
        <article className="work-chapter work-chapter-video" aria-labelledby="video-work-heading">
          <div className="work-file-tab work-file-tab--video" aria-hidden="true">
            <span>Video</span>
          </div>
          <div className="work-chapter-card" ref={videoCardRef}>
            <div className="work-chapter-surface">
              {renderChapterHeader('video')}
              <h2 className="sr-only" id="video-work-heading">Video projects</h2>
              <VideoRibbonStage
                projects={grouped.video}
                progressRef={videoProgressRef}
                activeInView={inView.video}
                onOpenProject={onOpenProject}
              />
            </div>
          </div>
        </article>
      </div>

      {/* Chapter 02: Graphics File (3D Cylinder Carousel + See More) */}
      <div className="work-chapter-track work-chapter-track--graphics" ref={graphicsTrackRef} data-category="graphics">
        <article className="work-chapter work-chapter-graphics" aria-labelledby="graphics-work-heading">
          <div className="work-file-tab work-file-tab--graphics" aria-hidden="true">
            <span>Graphics</span>
          </div>
          <div className="work-chapter-card" ref={graphicsCardRef}>
            <div className="work-chapter-surface">
              {renderChapterHeader('graphics')}
              <h2 className="sr-only" id="graphics-work-heading">Graphics projects</h2>
              <GraphicsCylinderStage
                projects={grouped.graphics}
                progressRef={graphicsProgressRef}
                activeInView={inView.graphics}
                onOpenProject={onOpenProject}
              />
            </div>
          </div>
        </article>
      </div>

      {/* Chapter 03: Web File (Circular 3D Vortex Cards -> Click to Open Details) */}
      <div className="work-chapter-track work-chapter-track--web" ref={webTrackRef} data-category="websites">
        <article className="work-chapter work-chapter-web" aria-labelledby="web-work-heading">
          <div className="work-file-tab work-file-tab--web" aria-hidden="true">
            <span>Web</span>
          </div>
          <div className="work-chapter-card" ref={webCardRef}>
            <div className="work-chapter-surface">
              {renderChapterHeader('websites')}
              <h2 className="sr-only" id="web-work-heading">Web projects</h2>
              <WebVortexStage
                projects={grouped.websites}
                progressRef={webProgressRef}
                activeInView={inView.web}
                onOpenProject={onOpenProject}
              />
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
