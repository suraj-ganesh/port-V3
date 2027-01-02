'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { profile, skills } from '../data/content';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+-=<>?/';

function runScramble(element: HTMLElement, duration = 900) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const nodes: { node: Text; text: string }[] = [];

  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    if (node.textContent && node.textContent.trim()) {
      nodes.push({ node, text: node.textContent });
    }
  }

  const totalChars = nodes.reduce((sum, item) => sum + item.text.length, 0);
  let frame = 0;
  const totalFrames = Math.max(1, Math.round(duration / 30));

  const interval = setInterval(() => {
    frame++;
    const resolved = Math.floor((frame / totalFrames) * totalChars);
    let seen = 0;

    nodes.forEach(({ node, text }) => {
      let output = '';
      for (let i = 0; i < text.length; i++) {
        if (text[i] === ' ' || text[i] === '\n') {
          output += text[i];
        } else if (seen < resolved) {
          output += text[i];
          seen++;
        } else {
          output += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
      }
      node.textContent = output;
    });

    if (frame >= totalFrames) {
      clearInterval(interval);
      nodes.forEach(({ node, text }) => {
        node.textContent = text;
      });
    }
  }, 30);
}

export function AboutReveal() {
  const sectionRef = useRef<HTMLElement>(null);
  const animatedRef = useRef(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !mounted) return;

    const stage = document.querySelector<HTMLElement>('.about-split-stage');
    const centerSlot = document.querySelector<HTMLElement>('.center-slot');
    const slotImg = document.querySelector<HTMLElement>('.slot-img');
    const chars = document.querySelectorAll<HTMLElement>('.char');
    const flyingClone = document.querySelector<HTMLElement>('.flying-portrait-clone');
    const targetPlaceholder = section.querySelector<HTMLElement>('.portrait-placeholder');
    const realPortrait = section.querySelector<HTMLElement>('.portrait-photo');
    const aboutHeading = section.querySelector<HTMLElement>('#about-heading');
    const aboutIntro = section.querySelector<HTMLElement>('.about-intro');
    const aboutKicker = section.querySelector<HTMLElement>('.about-kicker');
    const aboutAside = section.querySelector<HTMLElement>('.about-aside');
    const aboutLayout = section.querySelector<HTMLElement>('.about-layout-final');
    const portraitColumn = section.querySelector<HTMLElement>('.portrait-column');
    const aboutCopy = section.querySelector<HTMLElement>('.about-copy');

    if (
      !stage ||
      !centerSlot ||
      !slotImg ||
      !flyingClone ||
      !targetPlaceholder ||
      !realPortrait ||
      !aboutHeading ||
      !aboutIntro ||
      !aboutLayout ||
      !portraitColumn ||
      !aboutCopy
    ) {
      return;
    }

    const showFinal = () => {
      stage.style.display = 'none';
      flyingClone.style.display = 'none';
      realPortrait.style.opacity = '1';
      aboutLayout.style.opacity = '1';
      aboutLayout.style.visibility = 'visible';
      portraitColumn.style.opacity = '1';
      aboutCopy.style.opacity = '1';
      aboutHeading.style.opacity = '1';
      aboutIntro.style.opacity = '1';
      if (aboutKicker) aboutKicker.style.opacity = '1';
      if (aboutAside) aboutAside.style.opacity = '1';
    };

    const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
    const splitEase = 'cubic-bezier(0.76, 0, 0.24, 1)';
    const smoothEase = 'cubic-bezier(0.22, 1, 0.36, 1)';
    const settleEase = 'cubic-bezier(0.16, 1, 0.3, 1)';

    const startAnimation = async () => {
      if (animatedRef.current) return;
      animatedRef.current = true;

      try {
        // Stage 1: Clean blank white viewport + "Suraj" letters rise from mask
        stage.style.opacity = '1';
        stage.style.visibility = 'visible';

        chars.forEach((char, index) => {
          char.animate(
            [{ transform: 'translateY(135%)' }, { transform: 'translateY(0%)' }],
            { duration: 1100, delay: index * 70, easing: smoothEase, fill: 'forwards' }
          );
        });

        await wait(1300);

        // Stage 2: Split "Sur" | "aj" and open center thumbnail slot smoothly
        const slotWidth = Math.min(Math.max(window.innerWidth * 0.15, 130), 230);
        const splitOpen = centerSlot.animate(
          [
            { width: '0px', marginLeft: '0px', marginRight: '0px' },
            { width: `${slotWidth}px`, marginLeft: '0.18em', marginRight: '0.18em' },
          ],
          { duration: 1200, easing: splitEase, fill: 'forwards' }
        );

        slotImg.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 700,
          delay: 300,
          easing: smoothEase,
          fill: 'forwards',
        });

        await splitOpen.finished;
        await wait(600);

        // Stage 3: Measure exact viewport rects of the center slot & final portrait
        const slotRect = centerSlot.getBoundingClientRect();
        const targetRect = targetPlaceholder.getBoundingClientRect();

        const from = {
          top: `${slotRect.top}px`,
          left: `${slotRect.left}px`,
          width: `${slotRect.width}px`,
          height: `${slotRect.height}px`,
          borderRadius: '2px',
        };
        const to = {
          top: `${targetRect.top}px`,
          left: `${targetRect.left}px`,
          width: `${targetRect.width}px`,
          height: `${targetRect.height}px`,
          borderRadius: '0px',
        };

        // Intermediate frame: image drops downward first, then glides into its slot
        // More dramatic arc - drops further down before gliding up into place
        const mid = {
          top: `${slotRect.top + (targetRect.top - slotRect.top) * 0.85}px`,
          left: `${slotRect.left + (targetRect.left - slotRect.left) * 0.25}px`,
          width: `${slotRect.width + (targetRect.width - slotRect.width) * 0.5}px`,
          height: `${slotRect.height + (targetRect.height - slotRect.height) * 0.5}px`,
          borderRadius: '1px',
        };

        // Add a slight overshoot point for more natural feel
        const overshoot = {
          top: `${targetRect.top - 8}px`,
          left: `${targetRect.left}px`,
          width: `${targetRect.width + 4}px`,
          height: `${targetRect.height + 4}px`,
          borderRadius: '0px',
        };

        Object.assign(flyingClone.style, {
          top: from.top,
          left: from.left,
          width: from.width,
          height: from.height,
          display: 'block',
          opacity: '1',
          zIndex: '9999',
        });

        // Drop the wordmark letters out of view smoothly
        chars.forEach((char, index) => {
          char.animate(
            [{ transform: 'translateY(0%)' }, { transform: 'translateY(135%)' }],
            { duration: 800, delay: index * 35, easing: splitEase, fill: 'forwards' }
          );
        });

        // Reveal final layout behind the flying portrait (but keep portrait invisible until docked)
        aboutLayout.style.opacity = '1';
        aboutLayout.style.visibility = 'visible';
        portraitColumn.style.opacity = '1';
        aboutCopy.style.opacity = '1';
        realPortrait.style.opacity = '0'; // Keep hidden until animation completes

        // Single continuous, smoothly eased flight from center -> downward arc -> overshoot -> settle
        const flyAnim = flyingClone.animate(
          [
            { ...from, offset: 0, easing: 'cubic-bezier(0.42, 0, 0.28, 1)' },
            { ...mid, offset: 0.55, easing: settleEase },
            { ...overshoot, offset: 0.85, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' },
            { ...to, offset: 1, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
          ],
          { duration: 2000, easing: 'linear', fill: 'forwards' }
        );
        await flyAnim.finished;

        // Hold at final position briefly so user sees it locked in
        await wait(300);

        // Seamless swap: show real portrait, hide flying clone
        realPortrait.style.opacity = '1';
        realPortrait.style.transition = 'opacity 150ms ease-out';
        flyingClone.style.opacity = '0';
        flyingClone.style.transition = 'opacity 150ms ease-out';
        
        await wait(150);
        
        flyingClone.style.display = 'none';
        stage.style.display = 'none';

        // Stage 4: Text scramble / character decode on all About copy
        const scrambleTargets = [aboutKicker, aboutHeading, aboutIntro, aboutAside].filter(
          (el): el is HTMLElement => Boolean(el)
        );
        scrambleTargets.forEach((el, i) => {
          el.style.opacity = '1';
          el.animate(
            [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'translateY(0)' }],
            { duration: 700, delay: i * 100, easing: smoothEase, fill: 'both' }
          );
        });
        if (aboutKicker) runScramble(aboutKicker, 600);
        runScramble(aboutHeading, 1000);
        runScramble(aboutIntro, 1500);
        if (aboutAside) runScramble(aboutAside, 1100);
      } catch {
        showFinal();
      }
    };

    const checkInView = () => {
      if (animatedRef.current) return;
      const rect = section.getBoundingClientRect();
      // Wait until the user has actually scrolled onto the white About screen
      if (rect.top <= window.innerHeight * 0.12 && rect.bottom >= window.innerHeight * 0.85) {
        startAnimation();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          checkInView();
        }
      },
      { threshold: 0.75 }
    );

    observer.observe(section);
    window.addEventListener('scroll', checkInView, { passive: true });
    checkInView();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', checkInView);
    };
  }, [mounted]);

  return (
    <>
      <section
        ref={sectionRef}
        className="about-section about-reveal-section section-paper"
        id="about"
        aria-labelledby="about-heading"
      >
        <img className="flying-portrait-clone" src={profile.portrait} alt="" aria-hidden="true" />

        <div className="about-layout about-layout-final">
          <div className="portrait-column">
            <div className="portrait-tape tape-a" aria-hidden="true" />
            <div className="portrait-tape tape-b" aria-hidden="true" />
            <div className="portrait-card">
              <div className="portrait-placeholder">
                <img
                  className="portrait-photo"
                  src={profile.portrait}
                  alt="Suraj Ganesh"
                  loading="lazy"
                />
              </div>
              <div className="portrait-caption">
                <span className="handwritten">a face for the work</span>
              </div>
            </div>
            <div className="about-doodle handwritten" aria-hidden="true">
              nice to meet<br />you, properly
            </div>
          </div>

          <div className="about-copy">
            <p className="about-kicker">ABOUT</p>
            <h2 id="about-heading" className="about-heading">
              What’s up?
            </h2>
            <p className="about-intro">{profile.intro}</p>
            <p className="about-aside handwritten">
              Curious by nature.<br />Careful with the details.
            </p>
            <div className="skills-wrap">
              <div className="skill-tags">
                {skills.map((skill, index) => (
                  <span className={`skill-tag skill-${index % 4}`} key={skill}>
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {mounted &&
        createPortal(
          <div className="about-split-stage" aria-hidden="true">
            <div className="loader-wordmark">
              <span className="word-half">
                <span className="char">S</span>
                <span className="char">u</span>
                <span className="char">r</span>
              </span>

              <span className="center-slot">
                <img className="slot-img" src={profile.portrait} alt="" />
              </span>

              <span className="word-half">
                <span className="char">a</span>
                <span className="char">j</span>
              </span>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
