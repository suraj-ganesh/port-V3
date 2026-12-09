'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Navigation from './Navigation';
import Hero from './Hero';
import Work from './Work';
import About from './About';
import Experience from './Experience';
import Contact from './Contact';
import ProjectModal from './ProjectModal';
import { profile, type Project } from '../data/content';

gsap.registerPlugin(ScrollTrigger);

export function Portfolio() {
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const root = useRef<HTMLDivElement>(null);

  const openProject = useCallback((project: Project) => {
    setActiveProject(project);
  }, []);

  const closeProject = useCallback(() => {
    setActiveProject(null);
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const context = gsap.context(() => {
      const targets = gsap.utils.toArray<HTMLElement>('[data-reveal]');
      targets.forEach((target) => {
        gsap.fromTo(
          target,
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: target,
              start: 'top 88%',
              once: true,
            },
          },
        );
      });
    }, root);

    return () => context.revert();
  }, []);

  return (
    <div ref={root}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Navigation />
      <main id="main">
        <Hero onOpen={openProject} />
        <Work onOpen={openProject} />
        <About />
        <Experience />
        <Contact />
      </main>
      <footer className="site-footer">
        <div className="container footer-inner">
          <span>© 2026 {profile.name}</span>
          <span>{profile.location}</span>
          <a href="#top">Back to top</a>
        </div>
      </footer>
      <ProjectModal project={activeProject} onClose={closeProject} />
    </div>
  );
}
