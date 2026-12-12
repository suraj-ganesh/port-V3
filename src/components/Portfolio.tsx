'use client';

import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { ArrowRight, Hand, Instagram, Linkedin, Youtube } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AboutAccordion } from './AboutAccordion';
import { ContactGravity } from './ContactGravity';
import { FooterReveal } from './FooterReveal';
import { HeroReveal } from './HeroReveal';
import { Navigation } from './Navigation';
import { ProjectModal } from './ProjectModal';
import { ProjectStack } from './ProjectStack';
import { HeroScene, type GazeAim } from './HeroScene';
import { LogoIntro } from './LogoIntro';
import { ScrambleText } from './core/TextScramble';
import { profile, skills, type Project, type ProjectCategory } from '../data/content';

gsap.registerPlugin(ScrollTrigger);

export function Portfolio() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [heroReady, setHeroReady] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const [heroGaze, setHeroGaze] = useState<GazeAim | null>(null);
  const [hoveredCategory, setHoveredCategory] = useState<ProjectCategory | null>(null);
  const [inHero, setInHero] = useState(true);
  const [isWavingBubble, setIsWavingBubble] = useState(false);
  const handleHeroReady = useCallback(() => setHeroReady(true), []);
  const handleIntroComplete = useCallback(() => setIntroDone(true), []);

  useEffect(() => {
    const updateHeroVisible = () => {
      setInHero(window.scrollY < Math.max(120, window.innerHeight * 0.28));
    };
    updateHeroVisible();
    window.addEventListener('scroll', updateHeroVisible, { passive: true });
    window.addEventListener('resize', updateHeroVisible);

    let waveTimeout = 0;
    const onWave = () => {
      setIsWavingBubble(true);
      window.clearTimeout(waveTimeout);
      waveTimeout = window.setTimeout(() => setIsWavingBubble(false), 2600);
    };
    window.addEventListener('character:wave', onWave);

    return () => {
      window.removeEventListener('scroll', updateHeroVisible);
      window.removeEventListener('resize', updateHeroVisible);
      window.removeEventListener('character:wave', onWave);
      window.clearTimeout(waveTimeout);
    };
  }, []);

  useEffect(() => {
    const context = gsap.context(() => {
      // Smooth masked text reveals
      gsap.utils.toArray<HTMLElement>('.about-heading, .about-intro, .cg-header h2, .cg-sub').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 26, clipPath: 'inset(0 0 100% 0)', autoAlpha: 0 },
          {
            y: 0,
            clipPath: 'inset(0 0 0% 0)',
            autoAlpha: 1,
            duration: 0.85,
            ease: 'power3.out',
            clearProps: 'clipPath,transform',
            scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          },
        );
      });

      // Smooth photo loading / portrait reveal
      gsap.utils.toArray<HTMLElement>('.portrait-card').forEach((card) => {
        const img = card.querySelector<HTMLElement>('.portrait-photo');
        gsap.fromTo(
          card,
          { y: 28, scale: 0.94, autoAlpha: 0 },
          {
            y: 0,
            scale: 1,
            autoAlpha: 1,
            duration: 0.9,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: { trigger: card, start: 'top 88%', once: true },
          },
        );
        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.12, autoAlpha: 0 },
            {
              scale: 1,
              autoAlpha: 1,
              duration: 1.05,
              ease: 'power3.out',
              clearProps: 'transform',
              scrollTrigger: { trigger: card, start: 'top 88%', once: true },
            },
          );
        }
      });

      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((element) => {
        if (element.classList.contains('about-heading') || element.classList.contains('about-intro') || element.classList.contains('cg-header')) return;
        gsap.fromTo(element, { y: 24, scale: 0.97, autoAlpha: 0 }, {
          y: 0,
          scale: 1,
          autoAlpha: 1,
          duration: 0.78,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: { trigger: element, start: 'top 88%', once: true },
        });
      });
      gsap.utils.toArray<HTMLElement>('[data-stagger]').forEach((group) => {
        gsap.fromTo(group.children, { y: 16, scale: 0.95, autoAlpha: 0 }, {
          y: 0,
          scale: 1,
          autoAlpha: 1,
          duration: 0.64,
          stagger: 0.065,
          ease: 'back.out(1.15)',
          clearProps: 'transform',
          scrollTrigger: { trigger: group, start: 'top 88%', once: true },
        });
      });
      gsap.to('.paper-orb', {
        yPercent: -18,
        ease: 'none',
        scrollTrigger: { trigger: '.about-section', start: 'top bottom', end: 'bottom top', scrub: 0.8 },
      });
      gsap.to('.about-doodle', {
        yPercent: -10,
        rotate: -2,
        ease: 'none',
        scrollTrigger: { trigger: '.about-section', start: 'top bottom', end: 'bottom top', scrub: 1 },
      });
      gsap.to('.scroll-progress', {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: 0.3 },
      });
    });
    return () => context.revert();
  }, []);

  useLayoutEffect(() => {
    if (!heroReady || !introDone) return;
    const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
    intro.set('.site-header .wordmark', { autoAlpha: 1 });
    intro.fromTo('.nav-link', { y: -10, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.44, stagger: 0.07 });
    intro.fromTo('.hero-character', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.72, ease: 'power2.out' }, '-=0.25');
    intro.fromTo('.service-video h1', { y: 18, autoAlpha: 0, scale: 0.96 }, { y: 0, autoAlpha: 1, scale: 1, duration: 0.52 }, '-=0.52');
    intro.fromTo('.service-play', { y: 10, autoAlpha: 0, scale: 0.84 }, { y: 0, autoAlpha: 1, scale: 1, duration: 0.42, ease: 'back.out(1.3)' }, '-=0.3');
    intro.fromTo('.service-graphics', { y: 20, autoAlpha: 0, scale: 0.96 }, { y: 0, autoAlpha: 1, scale: 1, duration: 0.56 }, '-=0.38');
    intro.fromTo('.service-website', { y: 20, autoAlpha: 0, scale: 0.96 }, { y: 0, autoAlpha: 1, scale: 1, duration: 0.56 }, '-=0.42');
    intro.fromTo('.hero-bottom-left, .hero-socials', { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.48, stagger: 0.08 }, '-=0.26');
    return () => { intro.kill(); };
  }, [heroReady, introDone]);

  const openCategory = (category: ProjectCategory) => {
    window.dispatchEvent(new CustomEvent<ProjectCategory>('portfolio:category', { detail: category }));
  };

  return (
    <div className={`portfolio-app ${heroReady && introDone ? 'hero-intro-ready' : 'hero-intro-pending'}`}>
      <LogoIntro onComplete={handleIntroComplete} />
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="scroll-progress" aria-hidden="true" />
      <Navigation onGazeChange={setHeroGaze} />
      <main id="main">
        <section className="hero-section" id="top" aria-labelledby="hero-title">
          <HeroReveal activeCategory={hoveredCategory} />
          <div
            className="service-callout service-video"
            onPointerEnter={() => {
              setHeroGaze({ yaw: 0, pitch: 11 });
              setHoveredCategory('video');
            }}
            onPointerLeave={() => {
              setHeroGaze(null);
              setHoveredCategory(null);
            }}
          >
            <h1 id="hero-title" className="service-title"><a href="#work" onClick={() => openCategory('video')}><span>V</span><ScrambleText text="IDEO" delay={350} /></a></h1>
            <p className="service-subtitle"><ScrambleText text="CINEMATIC AND MOTION GRAPHICS" delay={650} /></p>
            <a className="service-play" href="#work" onClick={() => openCategory('video')} aria-label="Explore video projects"><ArrowRight size={17} strokeWidth={1.7} /></a>
          </div>
          <div
            className="service-callout service-graphics"
            onPointerEnter={() => {
              setHeroGaze({ yaw: -15, pitch: 2 });
              setHoveredCategory('graphics');
            }}
            onPointerLeave={() => {
              setHeroGaze(null);
              setHoveredCategory(null);
            }}
          >
            <a className="service-title" href="#work" onClick={() => openCategory('graphics')}><span>G</span><ScrambleText text="RAPHICS" delay={500} /></a>
            <div className="service-subrow">
              <span><ScrambleText text="BRANDING & VISUALS" delay={800} /></span>
              <a className="service-arrow" href="#work" onClick={() => openCategory('graphics')} aria-label="Explore graphic design projects"><ArrowRight size={15} strokeWidth={1.6} /></a>
            </div>
          </div>
          <div
            className="service-callout service-website"
            onPointerEnter={() => {
              setHeroGaze({ yaw: 15, pitch: 2 });
              setHoveredCategory('websites');
            }}
            onPointerLeave={() => {
              setHeroGaze(null);
              setHoveredCategory(null);
            }}
          >
            <a className="service-title" href="#work" onClick={() => openCategory('websites')}><span>W</span><ScrambleText text="EBSITE" delay={650} /></a>
            <div className="service-subrow">
              <span><ScrambleText text="UI/UX & WEB DEVELOPMENT" delay={950} /></span>
              <a className="service-arrow" href="#work" onClick={() => openCategory('websites')} aria-label="Explore website projects"><ArrowRight size={15} strokeWidth={1.6} /></a>
            </div>
          </div>
          <HeroScene onReady={handleHeroReady} gazePreset={heroGaze} />
          <button
            type="button"
            className={`hero-chat-bubble ${inHero ? 'is-visible' : 'is-hidden'} ${isWavingBubble ? 'is-waving' : ''}`}
            aria-live="polite"
            onClick={() => window.dispatchEvent(new CustomEvent('character:trigger-wave'))}
          >
            <Hand size={14} strokeWidth={1.8} className="hero-chat-icon" aria-hidden="true" />
            <span>{isWavingBubble ? "Hey, I'm Suraj! Hello there" : "Hey, I'm Suraj"}</span>
          </button>
          <div className="hero-bottom-left">CREATE <i>•</i> DESIGN <i>•</i> DEVELOP</div>
          <div className="hero-socials" aria-label="Social links">
            <a href={profile.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram size={17} /></a>
            <a href={profile.behance} target="_blank" rel="noreferrer" aria-label="Behance" className="behance-mark">Bē</a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin size={17} /></a>
            <a href="https://www.youtube.com/" target="_blank" rel="noreferrer" aria-label="YouTube"><Youtube size={17} /></a>
          </div>
        </section>

        <section className="about-section section-paper" id="about" aria-labelledby="about-heading">
          <div className="paper-orb" aria-hidden="true" />
          <div className="about-layout">
            <div className="portrait-column" data-reveal>
              <div className="portrait-tape tape-a" aria-hidden="true" />
              <div className="portrait-tape tape-b" aria-hidden="true" />
              <div className="portrait-card">
                <div className="portrait-placeholder">
                  <img className="portrait-photo" src={profile.portrait} alt="Suraj Ganesh" loading="lazy" />
                </div>
                <div className="portrait-caption"><span className="handwritten">a face for the work</span></div>
              </div>
              <div className="about-doodle handwritten" aria-hidden="true">nice to meet<br />you, properly</div>
            </div>
            <div className="about-copy">
              <h2 id="about-heading" className="about-heading" data-reveal>What’s<br /><span>up<span className="red-dot">?</span></span></h2>
              <p className="about-intro" data-reveal>{profile.intro}</p>
              <p className="about-aside handwritten" data-reveal>Curious by nature.<br />Careful with the details.</p>
              <div className="skills-wrap" data-reveal>
                <div className="skill-tags" data-stagger>
                  {skills.map((skill, index) => <span className={`skill-tag skill-${index % 4}`} key={skill}>{skill}</span>)}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="work-section" id="work" aria-label="Selected work">
          <ProjectStack onOpenProject={setSelectedProject} />
        </section>

        <AboutAccordion />

        <FooterReveal>
          <ContactGravity onGazeChange={setHeroGaze} />
        </FooterReveal>
      </main>
      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </div>
  );
}

