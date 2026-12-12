'use client';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef, type ReactNode } from 'react';

gsap.registerPlugin(ScrollTrigger);

type FooterRevealProps = {
  children: ReactNode;
};

export function FooterReveal({ children }: FooterRevealProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const sheet = sheetRef.current;
    const name = nameRef.current;
    if (!wrap || !sheet || !name) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const context = gsap.context(() => {
      // Initial goo-morph state: melted blob, blurred and stretched.
      gsap.set(name, {
        autoAlpha: 1,
        yPercent: 60,
        scaleY: 1.45,
        scaleX: 0.82,
        filter: 'blur(18px)',
        transformOrigin: '50% 100%',
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrap,
          start: 'top top',
          end: 'bottom bottom',
          scrub: reducedMotion ? false : 1,
        },
      });

      // Hold: let the white contact sheet sit fully in view first.
      tl.to({}, { duration: 0.35 }, 0);

      // Phase 1: the white sheet lifts up, revealing the black screen beneath.
      tl.to(sheet, {
        yPercent: -100,
        ease: 'power2.inOut',
        duration: 0.4,
      }, 0.35);

      // Phase 2: "surajganesh" morphs from a melted blob into crisp glyphs.
      tl.to(name, {
        yPercent: 0,
        scaleY: 1,
        scaleX: 1,
        filter: 'blur(0px)',
        duration: 0.35,
        ease: 'power4.out',
      }, 0.72);
    }, wrap);

    return () => context.revert();
  }, []);

  return (
    <div className="footer-reveal" ref={wrapRef}>
      {/* Black screen revealed underneath */}
      <div className="footer-reveal-black" aria-hidden="true">
        <div className="footer-reveal-name" ref={nameRef}>
          surajganesh
        </div>
      </div>

      {/* White sheet that lifts away on scroll */}
      <div className="footer-reveal-sheet" ref={sheetRef}>
        {children}
      </div>
    </div>
  );
}
