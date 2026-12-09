'use client';

import { useState } from 'react';
import { ArrowUpRight, Play } from 'lucide-react';
import {
  categoryCopy,
  profile,
  projects,
  type Project,
  type ProjectCategory,
} from '../data/content';

const categories: ProjectCategory[] = ['video', 'graphics', 'web'];

const categoryLabel: Record<ProjectCategory, string> = {
  video: 'Video',
  graphics: 'Graphics',
  web: 'Web',
};

type WorkProps = {
  onOpen: (project: Project) => void;
};

export default function Work({ onOpen }: WorkProps) {
  const [active, setActive] = useState<ProjectCategory>('video');
  const visibleProjects = projects.filter((project) => project.category === active);
  const meta = categoryCopy[active];

  return (
    <section id="work" className="section work" aria-labelledby="work-title">
      <div className="container">
        <header className="section-head" data-reveal>
          <span className="index">01</span>
          <h2 id="work-title">Selected work.</h2>
          <p>
            Edits, grades, motion, and the occasional web build — made for brands,
            creators, and campaigns.
          </p>
        </header>

        <div className="work-bar" data-reveal>
          <div className="tabs" role="tablist" aria-label="Project categories">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                id={`tab-${category}`}
                aria-selected={active === category}
                aria-controls="work-panel"
                className={active === category ? 'is-active' : undefined}
                onClick={() => setActive(category)}
              >
                {categoryLabel[category]}
              </button>
            ))}
          </div>
          <p className="work-count">
            {String(visibleProjects.length).padStart(2, '0')} projects — {meta.note}
          </p>
        </div>

        <div
          className={`gallery gallery-${active}`}
          id="work-panel"
          role="tabpanel"
          aria-labelledby={`tab-${active}`}
          data-reveal
        >
          {visibleProjects.map((project) => (
            <article className="project-card" key={project.id}>
              <button
                type="button"
                className="project-trigger"
                onClick={() => onOpen(project)}
                aria-label={`Open ${project.title}`}
              >
                <span className="project-media">
                  <img src={project.cover} alt={project.alt} loading="lazy" />
                  <span className="project-badge">{project.discipline}</span>
                  <span className="project-icon">
                    {project.category === 'video' ? (
                      <Play size={16} fill="currentColor" aria-hidden="true" />
                    ) : (
                      <ArrowUpRight size={16} aria-hidden="true" />
                    )}
                  </span>
                </span>
                <span className="project-meta">
                  <span className="project-title">{project.title}</span>
                  <span className="project-year">{project.year}</span>
                </span>
              </button>
            </article>
          ))}
        </div>

        <div className="work-foot">
          <span>{meta.index} — {meta.title}</span>
          <a href={`mailto:${profile.email}`}>
            Request the full reel
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}

