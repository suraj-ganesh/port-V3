'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { profile } from '../data/content';
import { initContactPills } from '../lib/contactPills';
import { TextScramble } from './core/TextScramble';
import type { GazeAim } from './RiggedCharacterScene';

type FooterRevealProps = {
  onGazeChange?: (gaze: GazeAim | null) => void;
};

export function FooterReveal({ onGazeChange }: FooterRevealProps) {
  const footerRef = useRef<HTMLElement>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLHeadingElement>(null);
  const pillsControllerRef = useRef<{ drop: () => void } | null>(null);
  const [scrambleTrigger, setScrambleTrigger] = useState(false);

  useEffect(() => {
    const field = fieldRef.current;
    const name = nameRef.current;
    if (!field) return;
    const controller = initContactPills(field, name, { autoDrop: false });
    pillsControllerRef.current = controller;
    return () => {
      controller();
      pillsControllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    let fired = false;
    const fire = () => {
      if (fired) return;
      fired = true;
      setScrambleTrigger(true);
      window.requestAnimationFrame(() => pillsControllerRef.current?.drop());
      onGazeChange?.({ yaw: 0, pitch: -8 });
    };

    // Footer is fixed behind <main>; pills drop ONLY when the page has scrolled
    // to the very bottom and <main> has fully uncovered the footer.
    const checkReveal = () => {
      const footer = footerRef.current;
      if (!footer) return;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const remaining = maxScroll - window.scrollY;
      // Only trigger at the very end of the page — when main's margin-bottom is
      // fully uncovered and the footer is revealed at the viewport bottom.
      if (maxScroll > 0 && remaining <= 8) fire();
    };

    checkReveal();
    window.addEventListener('scroll', checkReveal, { passive: true });
    window.addEventListener('resize', checkReveal);
    return () => {
      window.removeEventListener('scroll', checkReveal);
      window.removeEventListener('resize', checkReveal);
    };
  }, [onGazeChange]);

  const links = [
    { label: 'Email', href: `mailto:${profile.email}`, accent: false, icon: false },
    { label: 'Instagram', href: profile.instagram, accent: false, icon: false },
    { label: 'Behance', href: profile.behance, accent: false, icon: false },
    { label: 'LinkedIn', href: profile.linkedin, accent: false, icon: false },
    { label: 'GitHub', href: profile.github, accent: false, icon: false },
    { label: 'Resume', href: profile.resume, accent: true, icon: true },
  ];

  return (
    <footer
      ref={footerRef}
      className="footer-reveal footer-sticky"
      id="contact"
      aria-label="Contact and links"
      onPointerEnter={() => onGazeChange?.({ yaw: 0, pitch: -8 })}
      onPointerLeave={() => onGazeChange?.(null)}
    >
      <div className="footer-pills-field" ref={fieldRef} data-contact-pills="">
        {links.map((link) => (
          <a
            key={link.label}
            href={link.href}
            target={link.href.startsWith('mailto:') ? undefined : '_blank'}
            rel={link.href.startsWith('mailto:') ? undefined : 'noreferrer'}
            aria-label={`${link.label} — connect with Suraj`}
            className={`cg-pill ${link.accent ? 'cg-pill-accent' : ''}`}
          >
            <span className="cg-pill-inner">
              {link.label}
              {link.icon && <ArrowUpRight size={13} aria-hidden="true" />}
            </span>
          </a>
        ))}
      </div>

      <div className="footer-name-wrap">
        <h2
          ref={nameRef}
          className="footer-name"
          aria-label="surajganesh"
          onMouseEnter={() => setScrambleTrigger((prev) => !prev)}
        >
          <TextScramble trigger={scrambleTrigger} as="span">
            surajganesh
          </TextScramble>
        </h2>
      </div>
    </footer>
  );
}
