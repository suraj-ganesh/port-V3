import { ArrowRight, Menu } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { GazeAim } from './RiggedCharacterScene';

const links = [
  { href: '#about', label: 'ABOUT' },
  { href: '#work', label: 'WORK' },
  { href: '#contact', label: 'CONTACT', arrow: true },
];

type NavigationProps = {
  onGazeChange?: (gaze: GazeAim | null) => void;
};

export function Navigation({ onGazeChange }: NavigationProps) {
  const [active, setActive] = useState('about');
  const [menuOpen, setMenuOpen] = useState(false);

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

  return (
    <header className="site-header">
      <a className="wordmark" href="#top" aria-label="Suraj Ganesh, back to top">
        <img className="wordmark-logo" src="/logo.png" alt="" width={512} height={512} />
      </a>
      <button
        className="mobile-menu-toggle"
        type="button"
        aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((open) => !open)}
      >
        <Menu size={19} strokeWidth={1.7} />
      </button>
      <nav className={`nav-links ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
        {links.map((link, index) => (
          <a
            className={`nav-link ${active === link.href.slice(1) ? 'is-active' : ''}`}
            href={link.href}
            key={link.href}
            style={{ ['--nav-index' as string]: index }}
            onClick={() => setMenuOpen(false)}
            onPointerEnter={() => {
              if (link.href === '#contact') onGazeChange?.({ yaw: 0, pitch: -8 });
            }}
            onPointerLeave={() => onGazeChange?.(null)}
          >
            {link.label}
            {link.arrow && <ArrowRight className="nav-arrow" size={27} strokeWidth={1.4} aria-hidden="true" />}
          </a>
        ))}
      </nav>
    </header>
  );
}
