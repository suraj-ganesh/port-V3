'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function SurajTextAnimation() {
  const textRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (!textRef.current || !portraitRef.current) return;

    const textContainer = textRef.current;
    const portraitImg = portraitRef.current;

    // Split "suraj" into two parts by manipulating CSS clip-path
    textContainer.innerHTML = '';

    // Create two spans for "sur" and "aj"
    const surSpan = document.createElement('span');
    surSpan.className = 'suraj-part suraj-part-left';
    surSpan.textContent = 'sur';

    const ajSpan = document.createElement('span');
    ajSpan.className = 'suraj-part suraj-part-right';
    ajSpan.textContent = 'aj';

    textContainer.appendChild(surSpan);
    textContainer.appendChild(ajSpan);

    // Initial state - hidden and split
    gsap.set(surSpan, { y: -50, autoAlpha: 0 });
    gsap.set(ajSpan, { y: 50, autoAlpha: 0 });
    gsap.set(portraitImg, { y: -100, autoAlpha: 0, scale: 0.5 });

    const tl = gsap.timeline();

    // Animate text parts coming together
    tl.fromTo(surSpan, { y: -50, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, ease: 'power3.out' })
      .fromTo(ajSpan, { y: 50, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, ease: 'power3.out', delay: 0.1 });

    // Animate image appearing from between the text
    tl.fromTo(portraitImg, { y: -100, autoAlpha: 0, scale: 0.5 }, { 
      y: 0, autoAlpha: 1, scale: 1, duration: 1, 
      ease: 'power3.out',
      onComplete: () => {
        // After image animates, position it absolutely and let it slide down
        gsap.set(portraitImg, { 
          position: 'absolute',
          left: '50%',
          transform: 'translateX(-50%)'
        });
      }
    }, '<');

    // ScrollTrigger to trigger animation when user scrolls past hero section
    const scrollTrigger = ScrollTrigger.create({
      trigger: textContainer,
      start: 'top bottom',
      end: 'bottom top',
      onEnter: () => {
        // Start the GSAP timeline animation
        tl.play();
      },
      onEnterBack: () => {
        // Reset animation on scroll back
        tl.reverse();
        gsap.set(surSpan, { y: -50, autoAlpha: 0 });
        gsap.set(ajSpan, { y: 50, autoAlpha: 0 });
        gsap.set(portraitImg, { y: -100, autoAlpha: 0, scale: 0.5 });
      }
    });

    return () => {
      tl.kill();
      scrollTrigger.kill();
    };
  }, [textRef, portraitRef]);

  return (
    <div 
      ref={textRef}
      className="suraj-text-animation"
      style={{ display: 'none' }}
      aria-label="Suraj text animation"
    >
      <span>suraj</span>
      <div className="suraj-portrait-wrapper">
        <img 
          ref={portraitRef} 
          src="/media/profile.jpg" 
          alt="Suraj Ganesh portrait" 
          className="suraj-portrait"
          loading="lazy"
        />
      </div>
    </div>
  );
}