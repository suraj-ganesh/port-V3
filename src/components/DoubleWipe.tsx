'use client';

import { useEffect, useRef } from 'react';

const WIPE_DURATION = 620;
const EASING = 'cubic-bezier(0.87, 0, 0.13, 1)';

type Zone = 'work' | 'transition' | 'journey';

export function DoubleWipe() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const accentRef = useRef<HTMLDivElement>(null);
  const primaryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const accent = accentRef.current;
    const primary = primaryRef.current;
    const details = document.getElementById('details');
    const folderStack = document.getElementById('project-folder-stack');
    const work = document.getElementById('work');
    if (!wrap || !accent || !primary || !details || !(folderStack ?? work)) return;

    let start = 0;
    let end = 0;
    let lastZone: Zone = 'work';
    let isAnimating = false;

    const measure = () => {
      const anchor = folderStack ?? work!;
      // Only trigger once the user has scrolled past the folder stack.
      start = anchor.getBoundingClientRect().bottom + window.scrollY;
      end = details.getBoundingClientRect().top + window.scrollY;
    };

    const getZone = (): Zone => {
      const probe = window.scrollY + window.innerHeight * 0.55;
      if (probe < start) return 'work';
      if (probe < end) return 'transition';
      return 'journey';
    };

    measure();
    lastZone = getZone();

    const play = async (goingDown: boolean, targetY: number) => {
      if (isAnimating) return;
      isAnimating = true;

      const startY = goingDown ? '100%' : '-100%';
      const endY = goingDown ? '-100%' : '100%';

      accent.style.transform = `translateY(${startY})`;
      primary.style.transform = `translateY(${startY})`;
      wrap.style.visibility = 'visible';

      const wipeTiming: KeyframeAnimationOptions = {
        duration: WIPE_DURATION,
        easing: EASING,
        fill: 'forwards',
      };

      const in1 = accent.animate(
        [{ transform: `translateY(${startY})` }, { transform: 'translateY(0%)' }],
        wipeTiming,
      );
      const in2 = primary.animate(
        [{ transform: `translateY(${startY})` }, { transform: 'translateY(0%)' }],
        { ...wipeTiming, delay: 80 },
      );

      await Promise.all([in1.finished, in2.finished]);

      window.scrollTo({ top: Math.max(0, targetY), behavior: 'instant' as ScrollBehavior });
      await new Promise((resolve) => window.setTimeout(resolve, 120));

      const out2 = primary.animate(
        [{ transform: 'translateY(0%)' }, { transform: `translateY(${endY})` }],
        { ...wipeTiming, delay: 60 },
      );
      const out1 = accent.animate(
        [{ transform: 'translateY(0%)' }, { transform: `translateY(${endY})` }],
        { ...wipeTiming, delay: 140 },
      );

      await Promise.all([out2.finished, out1.finished]);

      wrap.style.visibility = 'hidden';
      [accent, primary].forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
      accent.style.transform = 'translateY(100%)';
      primary.style.transform = 'translateY(100%)';

      lastZone = goingDown ? 'journey' : 'work';
      window.setTimeout(() => {
        isAnimating = false;
        measure();
      }, 250);
    };

    const onScroll = () => {
      if (isAnimating) return;
      measure();
      const next = getZone();
      if (next === lastZone) return;
      if (lastZone === 'work' && next !== 'work') {
        lastZone = 'transition';
        void play(true, end);
      } else if (lastZone === 'journey' && next !== 'journey') {
        lastZone = 'transition';
        void play(false, Math.max(0, start - window.innerHeight * 0.85));
      } else {
        lastZone = next;
      }
    };

    const onResize = () => measure();

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <div className="double-wipe" ref={wrapRef} aria-hidden="true">
      <div className="wipe-layer wipe-layer--accent" ref={accentRef} />
      <div className="wipe-layer wipe-layer--primary" ref={primaryRef} />
    </div>
  );
}
