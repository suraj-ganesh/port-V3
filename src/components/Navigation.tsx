'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import type { GazeAim } from './RiggedCharacterScene';
import { profile } from '../data/content';

gsap.registerPlugin(CustomEase);

const links = [
  { href: '#top', label: 'Home', id: 'top' },
  { href: '#about', label: 'About', id: 'about' },
  { href: '#work', label: 'Work', id: 'work' },
  { href: '#contact', label: 'Contact', id: 'contact' },
];

const socials = [
  { label: 'Instagram', href: profile.instagram },
  { label: 'Behance', href: profile.behance },
  { label: 'LinkedIn', href: profile.linkedin },
  { label: 'GitHub', href: profile.github },
];

const quickLinks = [
  { label: 'Résumé ↗', href: profile.resume },
  { label: 'Email ↗', href: `mailto:${profile.email}` },
];

type NavigationProps = {
  onGazeChange?: (gaze: GazeAim | null) => void;
};

export function Navigation({ onGazeChange }: NavigationProps) {
  const [active, setActive] = useState('top');
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const enterEndRef = useRef(0);
  const isOpenRef = useRef(false);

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
    ['top', 'about', 'work', 'contact'].forEach((id) => {
      const node = document.getElementById(id);
      if (node) observer.observe(node);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const toggleBtn = toggleRef.current;
    const menuEl = menuRef.current;
    const overlayEl = overlayRef.current;
    if (!toggleBtn || !menuEl || !overlayEl) return;

    const mainEl = document.querySelector<HTMLElement>('[data-main]');
    const headerEl = document.querySelector<HTMLElement>('.site-header');
    const footerEl = document.querySelector<HTMLElement>('.footer-sticky');
    const heroCharacter = document.querySelector<HTMLElement>('.hero-character');
    const largeItems = menuEl.querySelectorAll<HTMLElement>('[data-reveal-l]');
    const smallItems = menuEl.querySelectorAll<HTMLElement>('[data-reveal-s]');
    const menuBorder = menuEl.querySelector<HTMLElement>('.underlay-nav__bottom-border');
    const darkEl = overlayEl.querySelector<HTMLElement>('.underlay-nav__dark');
    const corners = overlayEl.querySelectorAll<HTMLElement>('.underlay-nav__corner');
    const overlayBorders = overlayEl.querySelectorAll<HTMLElement>('.underlay-nav__border-row');
    const toggleLabels = toggleBtn.querySelectorAll<HTMLElement>('.underlay-nav__toggle-label');
    const toggleBars = toggleBtn.querySelectorAll<HTMLElement>('.underlay-nav__toggle-bar');

    if (!mainEl || !darkEl || !menuBorder) return;

    if (!CustomEase.get('energy')) {
      CustomEase.create('energy', 'M0,0 C0.32,0.72 0,1 1,1');
    }

    const slideTargets = [mainEl, overlayEl];
    if (headerEl) slideTargets.push(headerEl);
    if (heroCharacter) slideTargets.push(heroCharacter);
    if (footerEl) slideTargets.push(footerEl);
    const getMenuWidth = () => menuEl.offsetWidth;
    const getMenuOffset = () => -getMenuWidth();

    gsap.set(overlayEl, { visibility: 'hidden', pointerEvents: 'none' });
    gsap.set(darkEl, { autoAlpha: 0 });
    gsap.set(menuEl, { x: getMenuWidth });
    gsap.set(slideTargets, { x: 0 });
    gsap.set(toggleLabels, { yPercent: 0 });
    gsap.set(toggleBars, { y: 0, rotation: 0 });
    gsap.set(menuBorder, { scaleX: 0 });
    gsap.set(overlayBorders[0], { yPercent: -100 });
    gsap.set(overlayBorders[1], { yPercent: 100 });
    gsap.set(corners, { scale: 0 });
    gsap.set(largeItems, { autoAlpha: 0, xPercent: 25 });
    gsap.set(smallItems, { autoAlpha: 0, yPercent: 100 });

    const tl = gsap.timeline({
      paused: true,
      defaults: { ease: 'energy', easeReverse: 'power2.inOut' },
    });

    tl.set(overlayEl, { visibility: 'visible', pointerEvents: 'auto' }, 0)
      .to(menuEl, { x: 0, duration: 0.7 }, 0)
      .to(slideTargets, { x: getMenuOffset, duration: 0.7 }, 0)
      .to(darkEl, { autoAlpha: 1, duration: 0.5 }, 0)
      .to(corners, { scale: 1, duration: 0.5 }, 0)
      .to(overlayBorders, { yPercent: 0, duration: 0.5 }, 0)
      .to(toggleLabels, { yPercent: -100, duration: 0.4 }, 0)
      .to(toggleBars[0], { y: '0.25em', rotation: 45, duration: 0.35, ease: 'back.out(1.4)', easeReverse: 'power3.out' }, 0.05)
      .to(toggleBars[1], { y: '-0.25em', rotation: -45, duration: 0.35, ease: 'back.out(1.4)', easeReverse: 'power3.out' }, 0.05)
      .fromTo(largeItems, { autoAlpha: 0, xPercent: 25 }, { autoAlpha: 1, xPercent: 0, duration: 0.7, stagger: 0.05 }, 0)
      .fromTo(smallItems, { autoAlpha: 0, yPercent: 100 }, { autoAlpha: 1, yPercent: 0, duration: 0.5, stagger: 0.03, ease: 'power3.out' }, 0.3)
      .to(menuBorder, { scaleX: 1, duration: 0.5 }, '<');

    enterEndRef.current = tl.duration();
    tl.addPause();

    tl.to([largeItems, smallItems], { autoAlpha: 0, duration: 0.3 }, '<')
      .to(menuEl, { x: getMenuWidth, duration: 0.6 }, '<')
      .to(slideTargets, { x: 0, duration: 0.6 }, '<')
      .to(darkEl, { autoAlpha: 0, duration: 0.35, ease: 'power2.inOut' }, '<')
      .to(corners, { scale: 0, duration: 0.5 }, '<')
      .to(overlayBorders[0], { yPercent: -100, duration: 0.5 }, '<')
      .to(overlayBorders[1], { yPercent: 100, duration: 0.5 }, '<')
      .to(toggleLabels, { yPercent: 0, duration: 0.25, ease: 'power3.in' }, '<')
      .to(toggleBars, { y: 0, rotation: 0, duration: 0.25, ease: 'power3.in' }, '<')
      .set(overlayEl, { visibility: 'hidden', pointerEvents: 'none' });

    timelineRef.current = tl;

    const onResize = () => {
      tl.invalidate();
      if (isOpenRef.current) {
        gsap.set(menuEl, { x: 0 });
        gsap.set(slideTargets, { x: getMenuOffset() });
      } else {
        gsap.set(menuEl, { x: getMenuWidth() });
      }
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      tl.kill();
      timelineRef.current = null;
    };
  }, []);

  const toggleMenu = () => {
    const tl = timelineRef.current;
    if (!tl) return;
    const next = !isOpenRef.current;
    isOpenRef.current = next;
    setMenuOpen(next);
    document.body.setAttribute('data-menu-status', next ? 'open' : '');

    if (next) {
      tl.invalidate();
      if (tl.time() >= enterEndRef.current) tl.timeScale(1).restart();
      else tl.timeScale(1).play();
    } else {
      if (tl.time() < enterEndRef.current) tl.timeScale(1).reverse();
      else tl.timeScale(1).play();
    }
  };

  const closeMenu = () => {
    if (!isOpenRef.current) return;
    toggleMenu();
  };

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeMenu();
        toggleRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.classList.add('modal-open');
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('modal-open');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [menuOpen]);

  return (
    <>
      <header className={`site-header underlay-nav__header ${scrolled ? 'is-scrolled' : ''}`}>
        <a className="wordmark" href="#top" aria-label="Suraj Ganesh, back to top" onClick={closeMenu}>
          <img className="wordmark-logo" src="/logo.png" alt="" width={512} height={512} />
        </a>

        <button
          ref={toggleRef}
          className="underlay-nav__toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-controls="site-menu-panel"
          onClick={toggleMenu}
        >
          <span className="underlay-nav__toggle-text" aria-hidden="true">
            <span className="underlay-nav__toggle-label">Menu</span>
            <span className="underlay-nav__toggle-label">Close</span>
          </span>
          <span className="underlay-nav__toggle-icon" aria-hidden="true">
            <span className="underlay-nav__toggle-bar" />
            <span className="underlay-nav__toggle-bar" />
          </span>
        </button>
      </header>

      <nav
        ref={menuRef}
        id="site-menu-panel"
        data-underlay-nav-menu
        className="underlay-nav__menu"
        aria-label="Main navigation"
        aria-hidden={!menuOpen}
      >
        <div className="underlay-nav__inner">
          <ul className="underlay-nav__list">
            {links.map((link) => (
              <li key={link.id} data-reveal-l>
                <a
                  href={link.href}
                  aria-current={active === link.id ? 'page' : undefined}
                  className={`underlay-nav__link-large ${active === link.id ? 'w--current' : ''}`}
                  tabIndex={menuOpen ? 0 : -1}
                  onClick={closeMenu}
                  onPointerEnter={() => {
                    if (link.href === '#contact') onGazeChange?.({ yaw: 0, pitch: -8 });
                  }}
                  onPointerLeave={() => onGazeChange?.(null)}
                >
                  <span className="underlay-nav__link-label">{link.label}</span>
                </a>
              </li>
            ))}
          </ul>

          <div className="underlay-nav__bottom">
            <div className="underlay-nav__bottom-col">
              <div data-reveal-s>
                <span className="underlay-nav__link-small is--faded">Socials</span>
              </div>
              <ul className="underlay-nav__list is--small">
                {socials.map((social) => (
                  <li key={social.label} data-reveal-s>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noreferrer"
                      className="underlay-nav__link-small"
                      tabIndex={menuOpen ? 0 : -1}
                    >
                      {social.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="underlay-nav__bottom-col">
              <div data-reveal-s>
                <span className="underlay-nav__link-small is--faded">Quick Links</span>
              </div>
              <ul className="underlay-nav__list is--small">
                {quickLinks.map((quick) => (
                  <li key={quick.label} data-reveal-s>
                    <a
                      href={quick.href}
                      target={quick.href.startsWith('http') ? '_blank' : undefined}
                      rel={quick.href.startsWith('http') ? 'noreferrer' : undefined}
                      className="underlay-nav__link-small"
                      tabIndex={menuOpen ? 0 : -1}
                    >
                      {quick.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="underlay-nav__bottom-border" aria-hidden="true" />
          </div>
        </div>
      </nav>

      <div
        ref={overlayRef}
        data-underlay-nav-overlay
        className="underlay-nav__overlay"
        aria-hidden="true"
        onClick={closeMenu}
      >
        <div className="underlay-nav__dark" />
        <div className="underlay-nav__borders">
          <div className="underlay-nav__border-row">
            <div className="underlay-nav__border" />
            <div className="underlay-nav__corner" />
          </div>
          <div className="underlay-nav__border-row">
            <div className="underlay-nav__corner is--bottom" />
            <div className="underlay-nav__border" />
          </div>
        </div>
      </div>
    </>
  );
}
