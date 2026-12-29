'use client';

import { useEffect, useMemo, useState } from 'react';
import { categoryCopy, projects, type Project, type ProjectCategory } from '../data/content';
import { GraphicsCylinderStage } from './GraphicsCylinderStage';
import { VideoRibbonStage } from './VideoRibbonStage';
import { WebVortexStage } from './WebVortexStage';

type Props = { onOpenProject: (project: Project) => void };

export function ProjectStack({ onOpenProject }: Props) {
  const [depths, setDepths] = useState<Record<ProjectCategory, number>>({
    video: 0,
    graphics: 1,
    websites: 2,
  });

  const grouped = useMemo(() => ({
    video: projects.filter((project) => project.category === 'video'),
    graphics: projects.filter((project) => project.category === 'graphics'),
    websites: projects.filter((project) => project.category === 'websites'),
  }), []);

  const bringToFront = (category: ProjectCategory) => {
    setDepths((prev) => {
      const current = prev[category];
      if (current === 2) return prev;
      const next = { ...prev };
      (Object.keys(next) as ProjectCategory[]).forEach((key) => {
        const depth = next[key];
        if (key === category) next[key] = 2;
        else if (depth > current) next[key] = depth - 1;
      });
      return next;
    });

    const work = document.getElementById('work');
    if (work) {
      const top = work.getBoundingClientRect().top + window.scrollY - 92;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const handleHeroCategory = (event: Event) => {
      const category = (event as CustomEvent<ProjectCategory>).detail;
      if (category === 'video' || category === 'graphics' || category === 'websites') {
        bringToFront(category);
      }
    };
    window.addEventListener('portfolio:category', handleHeroCategory);
    return () => window.removeEventListener('portfolio:category', handleHeroCategory);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const renderChapterHeader = (category: ProjectCategory) => {
    const content = categoryCopy[category];
    return (
      <header className="work-chapter-header">
        <p className="work-chapter-kicker">{content.kicker}</p>
        <h3>{content.title}</h3>
      </header>
    );
  };

  return (
    <div className="folder-stack" id="project-folder-stack">
      <article
        className="folder-card card-video"
        data-category="video"
        data-depth={depths.video}
        aria-labelledby="video-work-heading"
        style={{ ['--depth' as string]: depths.video }}
      >
        <button type="button" className="folder-tab" onClick={() => bringToFront('video')}>
          video
        </button>
        <div className="folder-body">
          {renderChapterHeader('video')}
          <h2 className="sr-only" id="video-work-heading">Video projects</h2>
          <VideoRibbonStage
            projects={grouped.video}
            progressRef={{ current: 1 }}
            activeInView={depths.video === 2}
            onOpenProject={onOpenProject}
          />
        </div>
      </article>

      <article
        className="folder-card card-graphics"
        data-category="graphics"
        data-depth={depths.graphics}
        aria-labelledby="graphics-work-heading"
        style={{ ['--depth' as string]: depths.graphics }}
      >
        <button type="button" className="folder-tab" onClick={() => bringToFront('graphics')}>
          graphics
        </button>
        <div className="folder-body">
          {renderChapterHeader('graphics')}
          <h2 className="sr-only" id="graphics-work-heading">Graphics projects</h2>
          <GraphicsCylinderStage
            projects={grouped.graphics}
            progressRef={{ current: 1 }}
            activeInView={depths.graphics === 2}
            onOpenProject={onOpenProject}
          />
        </div>
      </article>

      <article
        className="folder-card card-web"
        data-category="websites"
        data-depth={depths.websites}
        aria-labelledby="web-work-heading"
        style={{ ['--depth' as string]: depths.websites }}
      >
        <button type="button" className="folder-tab" onClick={() => bringToFront('websites')}>
          web
        </button>
        <div className="folder-body">
          {renderChapterHeader('websites')}
          <h2 className="sr-only" id="web-work-heading">Web projects</h2>
          <WebVortexStage
            projects={grouped.websites}
            progressRef={{ current: 1 }}
            activeInView={depths.websites === 2}
            onOpenProject={onOpenProject}
          />
        </div>
      </article>
    </div>
  );
}
