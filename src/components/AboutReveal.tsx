'use client';

import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { profile, skills } from '../data/content';

gsap.registerPlugin(ScrollTrigger);

export function AboutReveal() {
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      const blank = section.querySelector<HTMLElement>('.about-blank');
      const stage = section.querySelector<HTMLElement>('.about-split-stage');
      const name = section.querySelector<HTMLElement>('.about-split-name');
      const left = section.querySelector<HTMLElement>('.about-split-left');
      const right = section.querySelector<HTMLElement>('.about-split-right');
      const imageWrap = section.querySelector<HTMLElement>('.about-split-image');
      const image = section.querySelector<HTMLElement>('.about-split-image img');
      const portraitTarget = section.querySelector<HTMLElement>('.portrait-placeholder');
      const realPortrait = section.querySelector<HTMLElement>('.portrait-photo');
      const copyItems = section.querySelectorAll<HTMLElement>('[data-about-copy]');

      if (!blank || !stage || !name || !left || !right || !imageWrap || !image || !portraitTarget || !realPortrait) return;

      gsap.set([realPortrait, ...Array.from(copyItems)], { clearProps: 'opacity,visibility,transform' });
      gsap.set([blank, stage, name, imageWrap], { autoAlpha: 0 });
      gsap.set([left, right], { xPercent: 0 });
      gsap.set(imageWrap, { width: 0, x: 0, y: 0, scale: 1 });

      if (reduceMotion) return;

      const placeImage = () => {
        const target = portraitTarget.getBoundingClientRect();
        const box = imageWrap.getBoundingClientRect();
        if (!box.width || !box.height || !target.width) return { dx: 0, dy: 0, scale: 1 };
        return {
          dx: target.left + target.width / 2 - (box.left + box.width / 2),
          dy: target.top + target.height / 2 - (box.top + box.height / 2),
          scale: target.width / Math.max(box.width, 1),
        };
      };

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 92%',
          end: 'top 10%',
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
        defaults: { ease: 'none' },
      });

      tl.to(blank, { autoAlpha: 1, duration: 0.35 }, 0)
        .set(stage, { autoAlpha: 1 }, 0)
        .fromTo(name, { autoAlpha: 0, y: 90, scale: 0.88 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1, ease: 'back.out(1.4)' }, 0.2)
        .to(left, { xPercent: -62, duration: 1.2, ease: 'expo.inOut' }, 1.4)
        .to(right, { xPercent: 62, duration: 1.2, ease: 'expo.inOut' }, 1.4)
        .to(imageWrap, { width: 'clamp(220px, 28vw, 420px)', autoAlpha: 1, duration: 1.2, ease: 'expo.inOut' }, 1.4)
        .fromTo(image, { scale: 1.18, yPercent: -6 }, { scale: 1, yPercent: 0, duration: 1.2, ease: 'power2.out' }, 1.4)
        .to(imageWrap, {
          x: () => placeImage().dx,
          y: () => placeImage().dy,
          scale: () => placeImage().scale,
          duration: 1.2,
          ease: 'power3.inOut',
        }, 2.8)
        .to(name, { autoAlpha: 0, y: -24, duration: 0.5, ease: 'power2.in' }, 2.8)
        .to([blank, stage, imageWrap], { autoAlpha: 0, duration: 0.7, ease: 'power1.out' }, 4.1);
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="about-section about-reveal-section section-paper" id="about" aria-labelledby="about-heading">
      <div className="about-blank" aria-hidden="true" />
      <div className="paper-orb" aria-hidden="true" />
      <div className="about-split-stage" aria-hidden="true">
        <div className="about-split-name">
          <span className="about-split-left">Su</span>
          <span className="about-split-image">
            <img src={profile.portrait} alt="" />
          </span>
          <span className="about-split-right">raj</span>
        </div>
      </div>

      <div className="about-layout about-layout-final">
        <div className="portrait-column" data-about-copy>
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
          <p className="about-kicker" data-about-copy>ABOUT</p>
          <h2 id="about-heading" className="about-heading" data-about-copy>What’s<br /><span>up<span className="red-dot">?</span></span></h2>
          <p className="about-intro" data-about-copy>{profile.intro}</p>
          <p className="about-aside handwritten" data-about-copy>Curious by nature.<br />Careful with the details.</p>
          <div className="skills-wrap" data-about-copy>
            <div className="skill-tags">
              {skills.map((skill, index) => <span className={`skill-tag skill-${index % 4}`} key={skill}>{skill}</span>)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
