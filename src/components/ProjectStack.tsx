import { ArrowDownRight, ArrowUpRight, ChevronDown, MoveUpRight, Play } from 'lucide-react';
import { gsap } from 'gsap';
import { useEffect, useMemo, useState, type KeyboardEvent } from 'react';
import { categoryCopy, projects, type Project, type ProjectCategory } from '../data/content';

type Props = { onOpenProject: (project: Project) => void };

const categories: ProjectCategory[] = ['video', 'graphics', 'websites'];
const names: Record<ProjectCategory, string> = { video: 'VIDEO', graphics: 'GRAPHICS', websites: 'WEB' };
const INITIAL_VISIBLE = 4;

export function ProjectStack({ onOpenProject }: Props) {
  const [active, setActive] = useState<ProjectCategory>('video');
  const [expanded, setExpanded] = useState(false);
  const visibleProjects = useMemo(() => projects.filter((project) => project.category === active), [active]);
  const shownProjects = expanded ? visibleProjects : visibleProjects.slice(0, INITIAL_VISIBLE);
  const hiddenCount = Math.max(visibleProjects.length - INITIAL_VISIBLE, 0);
  const content = categoryCopy[active];

  const selectCategory = (category: ProjectCategory) => {
    setActive(category);
    setExpanded(false);
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, category: ProjectCategory) => {
    const index = categories.indexOf(category);
    let next: ProjectCategory | undefined;
    if (event.key === 'ArrowRight') next = categories[(index + 1) % categories.length];
    if (event.key === 'ArrowLeft') next = categories[(index - 1 + categories.length) % categories.length];
    if (event.key === 'Home') next = categories[0];
    if (event.key === 'End') next = categories[categories.length - 1];
    if (next) {
      event.preventDefault();
      selectCategory(next);
      document.getElementById(`tab-${next}`)?.focus();
    }
  };

  useEffect(() => {
    const handleHeroCategory = (event: Event) => {
      const category = (event as CustomEvent<ProjectCategory>).detail;
      if (categories.includes(category)) {
        setActive(category);
        setExpanded(false);
      }
    };
    window.addEventListener('portfolio:category', handleHeroCategory);
    return () => window.removeEventListener('portfolio:category', handleHeroCategory);
  }, []);

  useEffect(() => {
    const panel = document.querySelector('.active-file-content');
    if (!panel) return;
    const context = gsap.context(() => {
      gsap.fromTo(panel, { y: 14, autoAlpha: 0.3 }, { y: 0, autoAlpha: 1, duration: 0.42, ease: 'power2.out' });
      gsap.fromTo(panel.querySelectorAll('.project-art'), { clipPath: 'inset(0 100% 0 0)' }, {
        clipPath: 'inset(0 0% 0 0)', duration: 0.82, stagger: 0.13, ease: 'power3.out', clearProps: 'clipPath',
        scrollTrigger: { trigger: panel, start: 'top 86%', once: true },
      });
      gsap.fromTo(panel.querySelectorAll('.project-card'), { y: 18, scale: 0.96, autoAlpha: 0 }, {
        y: 0, scale: 1, autoAlpha: 1, duration: 0.62, stagger: 0.08, ease: 'back.out(1.1)', clearProps: 'transform,opacity,visibility',
        scrollTrigger: { trigger: panel, start: 'top 86%', once: true },
      });
    }, panel);
    return () => context.revert();
  }, [active]);

  useEffect(() => {
    if (!expanded) return;
    const extras = Array.from(document.querySelectorAll('.active-file-content .project-card')).slice(INITIAL_VISIBLE);
    if (!extras.length) return;
    const context = gsap.context(() => {
      gsap.fromTo(extras, { y: 18, scale: 0.96, autoAlpha: 0 }, {
        y: 0, scale: 1, autoAlpha: 1, duration: 0.52, stagger: 0.07, ease: 'back.out(1.1)', clearProps: 'transform,opacity,visibility',
      });
    });
    return () => context.revert();
  }, [expanded]);

  return (
    <div className={`file-stack active-${active}`}>
      <div className="file-tabs" role="tablist" aria-label="Project categories" data-stagger>
        {categories.map((category) => (
          <button
            className={`file-tab tab-${category} ${active === category ? 'is-selected' : ''}`}
            id={`tab-${category}`}
            type="button"
            role="tab"
            aria-selected={active === category}
            aria-controls={active === category ? `panel-${category}` : undefined}
            tabIndex={active === category ? 0 : -1}
            key={category}
            onClick={() => selectCategory(category)}
            onKeyDown={(event) => handleTabKeyDown(event, category)}
          >
            {names[category]}
            {active === category && <ArrowDownRight size={14} aria-hidden="true" />}
          </button>
        ))}
      </div>
      <div
        className={`active-file file-${active}`}
        id={`panel-${active}`}
        role="tabpanel"
        aria-labelledby={`tab-${active}`}
      >
        <div className="active-file-content">
          <div className="file-heading">
            <h3>{content.title}</h3>
          </div>
          <div className={`project-grid project-grid-${active}`}>
            {shownProjects.map((project) => (
              <article className={`project-card project-${project.category}`} key={project.id}>
                <button className="project-art" type="button" onClick={() => onOpenProject(project)} aria-label={`Open ${project.title} preview`}>
                  <img src={project.cover} alt={project.alt} loading="lazy" />
                  <span className="project-launch">{project.videoSrc ? <Play size={15} fill="currentColor" /> : <MoveUpRight size={17} />}</span>
                </button>
                <div className="project-info">
                  <h4>{project.title}</h4>
                </div>
                <div className="project-foot">
                  <p>{project.description}</p>
                  <button className="view-project" onClick={() => onOpenProject(project)} type="button">
                    {project.videoSrc ? 'PLAY PREVIEW' : 'VIEW PROJECT'} <ArrowUpRight size={13} />
                  </button>
                </div>
              </article>
            ))}
          </div>
          {hiddenCount > 0 && (
            <div className="project-more-row">
              <button className="project-more" type="button" onClick={() => setExpanded((value) => !value)} aria-expanded={expanded}>
                {expanded ? 'SHOW LESS' : 'SHOW MORE'}
                <ChevronDown size={15} className={expanded ? 'is-flipped' : ''} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
