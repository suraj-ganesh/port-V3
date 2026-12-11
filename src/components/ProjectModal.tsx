import { ArrowUpRight, CircleX } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { Project } from '../data/content';

type Props = {
  project: Project | null;
  onClose: () => void;
};

export function ProjectModal({ project, onClose }: Props) {
  const dialogRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!project) return;
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    requestAnimationFrame(() => closeButtonRef.current?.focus());
    const handleDialogKeys = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"])',
      )).filter((node) => !node.hasAttribute('disabled'));
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) {
        event.preventDefault();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', handleDialogKeys);
    document.body.classList.add('modal-open');
    return () => {
      document.removeEventListener('keydown', handleDialogKeys);
      document.body.classList.remove('modal-open');
      previousFocusRef.current?.focus();
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div className="project-modal" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal-panel" ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="modal-title" aria-describedby="modal-description">
        <button className="modal-close" ref={closeButtonRef} onClick={onClose} aria-label="Close project preview" type="button">
          <CircleX size={25} strokeWidth={1.4} />
        </button>
        <div className={`modal-media modal-media-${project.category}`}>
          {project.videoSrc ? (
            <video
              className={`modal-video modal-video-${project.category}`}
              controls
              autoPlay
              playsInline
              poster={project.cover}
              aria-label={`${project.title} video sample`}
            >
              <source src={project.videoSrc} type="video/mp4" />
              Your browser does not support embedded video.
            </video>
          ) : (
            <img src={project.cover} alt={project.alt} />
          )}
        </div>
        <div className="modal-copy">
          <div>
            <h2 id="modal-title">{project.title}<span className="red-dot">.</span></h2>
          </div>
          <div className="modal-description">
            <p id="modal-description">{project.description}</p>
            {project.href ? (
              <a className="text-link" href={project.href} target="_blank" rel="noopener noreferrer">
                OPEN LIVE SITE <ArrowUpRight size={14} />
              </a>
            ) : (
              <a className="text-link" href="#contact" onClick={onClose}>START A PROJECT <ArrowUpRight size={14} /></a>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
