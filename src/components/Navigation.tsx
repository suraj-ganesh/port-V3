'use client';

import { ArrowRight, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { GazeAim } from './RiggedCharacterScene';

const links = [
  { href: '#about', label: 'About', id: 'about' },
  { href: '#work', label: 'Work', id: 'work' },
  { href: '#contact', label: 'Contact', id: 'contact', arrow: true },
];

type NavigationProps = {
  onGazeChange?: (gaze: GazeAim | null) => void;
};

export function Navigation({ onGazeChange }: NavigationProps) {
  const [active, setActive] = useState('about');
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: '-28% 0px -54% 0px', threshold: [0, 0.2, 0.45, 0.7] },
    );
    ['about', 'work', 'contact'].forEach((id) => {
      const node = document.getElementById(id);
      if (node) observer.observe(node);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.body.classList.add('modal-open');
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('modal-open');
    };
  }, [menuOpen]);

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <a className="wordmark" href="#top" aria-label="Suraj Ganesh, back to top">
        <img className="wordmark-logo" src="/logo.png" alt="" width={512} height={512} />
      </a>

      <button
        className="nav-hamburger"
        type="button"
        aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
        aria-expanded={menuOpen}
        aria-controls="site-menu-panel"
        onClick={() => setMenuOpen((open) => !open)}
      >
        {menuOpen ? <X size={20} strokeWidth={1.7} /> : <Menu size={20} strokeWidth={1.7} />}
      </button>

      <div
        className={`nav-menu-backdrop ${menuOpen ? 'is-open' : ''}`}
        aria-hidden="true"
        onClick={() => setMenuOpen(false)}
      />
      <nav
        id="site-menu-panel"
        className={`nav-menu-panel ${menuOpen ? 'is-open' : ''}`}
        aria-label="Main navigation"
        aria-hidden={!menuOpen}
      >
        <div className="nav-menu-links">
          {links.map((link, index) => (
            <a
              key={link.href}
              href={link.href}
              className={`nav-menu-link ${active === link.id ? 'is-active' : ''}`}
              style={{ transitionDelay: menuOpen ? `${90 + index * 55}ms` : '0ms' }}
              tabIndex={menuOpen ? 0 : -1}
              onClick={() => setMenuOpen(false)}
              onPointerEnter={() => {
                if (link.href === '#contact') onGazeChange?.({ yaw: 0, pitch: -8 });
              }}
              onPointerLeave={() => onGazeChange?.(null)}
            >
              <span>{link.label}</span>
              {link.arrow && <ArrowRight className="nav-arrow" size={18} strokeWidth={1.8} aria-hidden="true" />}
            </a>
          ))}
        </div>
      </nav>
    </header>
  );
}
