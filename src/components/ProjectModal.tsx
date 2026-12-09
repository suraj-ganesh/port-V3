'use client';

import { useEffect, useRef } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import type { Project } from '../data/content';

type ProjectModalProps = {
  project: Project | null;
  onClose: () => void;
};

export default function ProjectModal({ project, onClose }: ProjectModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!project) return;

    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="modal-panel">
        <button
          ref={closeRef}
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close project"
        >
          <X size={20} />
        </button>

        <div className="modal-media">
          {project.videoSrc ? (
            <video
              key={project.id}
              src={project.videoSrc}
              poster={project.cover}
              controls
              autoPlay
              playsInline
              preload="metadata"
            />
          ) : (
            <img src={project.cover} alt={project.alt} />
          )}
        </div>

        <div className="modal-body">
          <div>
            <p className="modal-kicker">
              {project.discipline} — {project.year}
            </p>
            <h2 id="modal-title">{project.title}</h2>
            <p>{project.description}</p>
          </div>

          <div className="modal-aside">
            {project.href && (
              <a
                className="btn btn-solid"
                href={project.href}
                target="_blank"
                rel="noreferrer"
              >
                Visit live site
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            )}
            {project.videoSrc && (
              <p className="modal-note">Video hosted on Cloudinary</p>
            )}
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
