'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { categoryCopy, projects, type ProjectCategory } from '../data/content';

const caseOrder: ProjectCategory[] = ['video', 'graphics', 'websites'];

const categoryLabel: Record<ProjectCategory, string> = {
  video: 'Video',
  graphics: 'Graphics',
  websites: 'Web',
};

const caseStudies = caseOrder
  .map((category) => {
    const project = projects.find((item) => item.category === category);
    return project ? { category, project } : null;
  })
  .filter((entry): entry is { category: ProjectCategory; project: (typeof projects)[number] } => entry !== null);

export function WorkCaseStudy() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const articles = gsap.utils.toArray<HTMLElement>('.work-case-study', container);
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const timelines: gsap.core.Timeline[] = [];

      articles.forEach((article) => {
        const q = gsap.utils.selector(article);
        const tl = gsap.timeline({
          scrollTrigger: { trigger: article, start: 'top 85%', once: true },
        });

        tl.fromTo(article, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: 'power2.out' });
        tl.fromTo(q('.work-case-study-tag'), { y: -20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.28, ease: 'power3.out' }, 0.09);
        tl.fromTo(q('.work-case-study-date'), { y: -20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.25, ease: 'power3.out' }, 0.15);
        tl.fromTo(q('.work-case-study-title'), { y: -20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.35, ease: 'power3.out' }, 0.21);
        tl.fromTo(q('.work-case-study-description'), { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.35, ease: 'power2.out' }, 0.27);
        tl.fromTo(q('.work-case-study-view'), { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.3, ease: 'power2.out' }, 0.33);
        tl.fromTo(q('.work-case-study-tags'), { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.35, ease: 'power2.out' }, 0.39);
        tl.fromTo(q('.work-case-study-media'), { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, ease: 'power2.out' }, 0.45);

        timelines.push(tl);
      });

      return () => {
        timelines.forEach((tl) => {
          tl.scrollTrigger?.kill();
          tl.kill();
        });
      };
    });

    mm.add('(prefers-reduced-motion: reduce)', () => {
      gsap.set(articles, { autoAlpha: 1 });
      gsap.set(
        container.querySelectorAll<HTMLElement>(
          '.work-case-study-tag, .work-case-study-date, .work-case-study-title, .work-case-study-description, .work-case-study-view, .work-case-study-tags, .work-case-study-media',
        ),
        { autoAlpha: 1, y: 0 },
      );
    });

    return () => mm.revert();
  }, []);

  return (
    <div ref={containerRef} className="work-case-studies">
      {caseStudies.map(({ category, project }) => {
        const copy = categoryCopy[category];
        const href = project.href ?? project.videoSrc ?? '#';
        const external = href.startsWith('http');

        return (
          <article key={category} className={`work-case-study work-case-study--${category}`}>
            <div className="work-case-study-tag-row">
              <span className="work-case-study-tag ca-mono">
                <svg viewBox="0 0 24 24" fill="currentColor" className="work-case-study-tag-icon" aria-hidden="true">
                  <path d="M12 2c1 5 4 8 9 9-5 1-8 4-9 9-1-5-4-8-9-9 5-1 8-4 9-9Z" />
                </svg>
                {copy.kicker}
              </span>
            </div>

            <div className="work-case-study-panel">
              <div className="work-case-study-copy">
                <span className="work-case-study-date ca-mono">{project.year}</span>
                <h2 className="work-case-study-title">{project.title}</h2>
                <p className="work-case-study-description">{project.description}</p>
                <a
                  className="work-case-study-view ca-mono"
                  href={href}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noreferrer' : undefined}
                >
                  {project.category === 'websites' ? 'Visit site' : 'View project'}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" className="work-case-study-view-icon" aria-hidden="true">
                    <path d="M7 17 17 7M9 7h8v8" />
                  </svg>
                </a>
                <div className="work-case-study-tags">
                  <span className="work-case-study-tag-chip">{project.discipline}</span>
                  <span className="work-case-study-tag-chip">{categoryLabel[category]}</span>
                </div>
              </div>

              <div className="work-case-study-media">
                <div className="work-case-study-media-frame">
                  <span className="work-case-study-tape work-case-study-tape-a" aria-hidden="true" />
                  <span className="work-case-study-tape work-case-study-tape-b" aria-hidden="true" />
                  <div className="work-case-study-media-inner">
                    <img src={project.cover} alt={project.alt} />
                  </div>
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
