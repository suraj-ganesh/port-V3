'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

type LogoIntroProps = {
  onComplete?: () => void;
};

export function LogoIntro({ onComplete }: LogoIntroProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLImageElement>(null);
  const blurRef = useRef<SVGFEGaussianBlurElement>(null);
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    const target = document.querySelector<HTMLImageElement>('.wordmark-logo');
    if (!target || !overlayRef.current || !stageRef.current || !spotRef.current || !logoRef.current) {
      if (target) gsap.set(target, { autoAlpha: 1 });
      setComplete(true);
      onComplete?.();
      return;
    }

    document.body.classList.add('logo-intro-lock');
    gsap.set(target, { autoAlpha: 0 });

    const logoBounds = logoRef.current.getBoundingClientRect();
    const targetBounds = target.getBoundingClientRect();
    const deltaX = targetBounds.left + targetBounds.width / 2 - (logoBounds.left + logoBounds.width / 2);
    const deltaY = targetBounds.top + targetBounds.height / 2 - (logoBounds.top + logoBounds.height / 2);
    const targetScale = targetBounds.width / logoBounds.width;

    const context = gsap.context(() => {
      const blurProxy = { std: 0 };
      const applyBlur = () => {
        if (blurRef.current) {
          blurRef.current.setAttribute('stdDeviation', blurProxy.std.toFixed(2));
        }
      };

      const timeline = gsap.timeline({
        defaults: { ease: 'power3.inOut' },
        onComplete: () => {
          gsap.set(target, { autoAlpha: 1 });
          setComplete(true);
          document.body.classList.remove('logo-intro-lock');
          ScrollTrigger.refresh();
          onComplete?.();
        },
      });

      timeline
        .set(spotRef.current, {
          width: 68,
          height: 68,
          scale: 0,
          scaleX: 1,
          scaleY: 1,
          borderRadius: '50%',
          autoAlpha: 0,
        })
        .set(logoRef.current, {
          autoAlpha: 0,
          scale: 0.24,
          scaleX: 0.72,
          scaleY: 1.32,
          rotation: 0,
        })
        // 1. Plain white screen, then pop out a small black dot in the center
        .to(spotRef.current, {
          autoAlpha: 1,
          scale: 1,
          duration: 0.44,
          ease: 'back.out(2)',
        }, 0.22)
        // 2. Deform the black dot organically and fuse into the logo via gooey filter
        .to(blurProxy, {
          std: 10.5,
          duration: 0.24,
          ease: 'power2.in',
          onUpdate: applyBlur,
        })
        .to(spotRef.current, {
          borderRadius: '40% 60% 66% 34% / 52% 34% 66% 48%',
          scaleX: 1.5,
          scaleY: 0.72,
          duration: 0.3,
          ease: 'sine.inOut',
        }, '<')
        .to(spotRef.current, {
          borderRadius: '62% 38% 36% 64% / 44% 64% 36% 56%',
          scaleX: 0.85,
          scaleY: 1.35,
          duration: 0.34,
          ease: 'sine.inOut',
        })
        .to(logoRef.current, {
          autoAlpha: 1,
          scale: 1.04,
          scaleX: 1,
          scaleY: 1,
          duration: 0.56,
          ease: 'power3.out',
        }, '-=0.34')
        .to(spotRef.current, {
          scale: 0.28,
          autoAlpha: 0,
          duration: 0.42,
          ease: 'power2.inOut',
        }, '-=0.42')
        // 3. Sharpen the reformed logo
        .to(blurProxy, {
          std: 0,
          duration: 0.34,
          ease: 'power2.out',
          onUpdate: applyBlur,
        }, '-=0.28')
        .set(stageRef.current, { filter: 'none' })
        .to(logoRef.current, {
          scale: 1,
          duration: 0.16,
          ease: 'power2.out',
        }, '<')
        // 4. Spin around once
        .to(logoRef.current, {
          rotation: 360,
          duration: 0.72,
          ease: 'power2.inOut',
        }, '+=0.06')
        // 5. Smoothly move up to the navbar original position
        .to(logoRef.current, {
          x: deltaX,
          y: deltaY,
          scale: targetScale,
          duration: 0.9,
          ease: 'power3.inOut',
        }, '+=0.06')
        .to(overlayRef.current, {
          autoAlpha: 0,
          duration: 0.28,
          ease: 'power2.out',
        }, '-=0.14');
    });

    return () => {
      context.revert();
      document.body.classList.remove('logo-intro-lock');
    };
  }, [onComplete]);

  if (complete) return null;

  return (
    <div className="logo-intro" ref={overlayRef} aria-hidden="true">
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <filter id="logo-gooey-morph" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur ref={blurRef} in="SourceGraphic" stdDeviation="0" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
              result="goo"
            />
          </filter>
        </defs>
      </svg>
      <div className="logo-intro-stage" ref={stageRef} style={{ filter: 'url(#logo-gooey-morph)' }}>
        <div className="logo-intro-spot" ref={spotRef} />
        <img
          className="logo-intro-logo"
          ref={logoRef}
          src="/logo.png"
          alt=""
          width={512}
          height={512}
          draggable={false}
        />
      </div>
    </div>
  );
}
