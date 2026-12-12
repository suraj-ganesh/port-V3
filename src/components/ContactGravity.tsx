'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { profile } from '../data/content';
import { initContactPills } from '../lib/contactPills';
import type { GazeAim } from './RiggedCharacterScene';

type ContactGravityProps = {
  onGazeChange?: (gaze: GazeAim | null) => void;
};

export function ContactGravity({ onGazeChange }: ContactGravityProps) {
  const fieldRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLHeadingElement>(null);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [formSent, setFormSent] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
    } catch {
      /* fallback ignored */
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2000);
  };

  useEffect(() => {
    const field = fieldRef.current;
    if (!field) return;
    return initContactPills(field, nameRef.current);
  }, []);

  useEffect(() => {
    if (!inquiryOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInquiryOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inquiryOpen]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get('name') ?? '').trim();
    const email = String(formData.get('email') ?? '').trim();
    const details = String(formData.get('details') ?? '').trim();
    const subject = encodeURIComponent(`Project enquiry from ${name || 'your portfolio'}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nProject details:\n${details}`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    setFormSent(true);
  };

  const links = [
    { label: 'Email', href: `mailto:${profile.email}` },
    { label: 'Instagram', href: profile.instagram },
    { label: 'Behance', href: profile.behance },
    { label: 'LinkedIn', href: profile.linkedin },
    { label: 'YouTube', href: 'https://www.youtube.com/' },
    { label: 'Resume', href: '/SurajGaneshResume.pdf' },
  ];

  return (
    <section
      className="contact-section contact-gravity"
      id="contact"
      aria-labelledby="contact-heading"
      onPointerEnter={() => onGazeChange?.({ yaw: 0, pitch: -8 })}
      onPointerLeave={() => onGazeChange?.(null)}
    >
      <div className="cg-header" data-reveal>
        <h2 id="contact-heading">
          Have something <span>in mind<span className="red-dot">?</span></span>
        </h2>
        <p className="cg-sub">
          Got an idea, a project, or just want to say hello? Grab a pill or drop a note.
        </p>
      </div>

      <div className="cg-compartment">
        <div className="cg-compartment-bar">
          <span className="cg-compartment-hint">DRAG OR TOSS A PILL · CLICK TO CONNECT</span>
          <div className="cg-compartment-actions">
            <button type="button" className="cg-copy-email" onClick={copyEmail}>
              {copiedEmail ? 'COPIED TO CLIPBOARD' : profile.email}
            </button>
            <a href="#top" className="cg-top-link">
              TOP <ArrowUpRight size={12} aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className="cg-field" ref={fieldRef} data-contact-pills="">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target={link.href.startsWith('mailto:') ? undefined : '_blank'}
              rel={link.href.startsWith('mailto:') ? undefined : 'noreferrer'}
              aria-label={`${link.label} — get in touch`}
              className="cg-pill"
            >
              <span className="cg-pill-inner">{link.label}</span>
            </a>
          ))}
          <button
            type="button"
            className="cg-pill cg-pill-accent"
            onClick={() => {
              setFormSent(false);
              setInquiryOpen(true);
            }}
            aria-haspopup="dialog"
          >
            <span className="cg-pill-inner">
              Project Note <ArrowUpRight size={14} aria-hidden="true" />
            </span>
          </button>
        </div>

        <h3
          ref={nameRef}
          className="cg-name is-cut"
          aria-label="Suraj Ganesh"
        >
          SURAJ GANESH
        </h3>
      </div>

      {inquiryOpen && (
        <div
          className="cg-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Send a project inquiry"
          onClick={() => setInquiryOpen(false)}
        >
          <div className="cg-modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="cg-modal-close"
              onClick={() => setInquiryOpen(false)}
              aria-label="Close"
            >
              <X size={18} />
            </button>
            <p className="form-note handwritten">tell me a little about it first</p>
            <form className="contact-form" onSubmit={handleSubmit}>
              <label htmlFor="contact-name">YOUR NAME<span>*</span></label>
              <input id="contact-name" name="name" autoComplete="name" placeholder="What should I call you?" required />
              <label htmlFor="contact-email">YOUR EMAIL<span>*</span></label>
              <input id="contact-email" name="email" type="email" autoComplete="email" placeholder="you@somewhere.com" required />
              <label htmlFor="contact-details">A LITTLE ABOUT THE PROJECT<span>*</span></label>
              <textarea id="contact-details" name="details" rows={4} placeholder="The idea, the timeline, the big picture…" required />
              <button className="send-button" type="submit">
                {formSent ? 'EMAIL DRAFT READY' : 'SEND A MESSAGE'} <ArrowUpRight size={17} />
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
