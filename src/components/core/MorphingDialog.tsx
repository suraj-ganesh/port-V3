'use client';

import { X } from 'lucide-react';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

type MorphingDialogContextValue = {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  triggerRef: React.RefObject<HTMLElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
};

const MorphingDialogContext = createContext<MorphingDialogContextValue | null>(null);

function useMorphingDialog() {
  const ctx = useContext(MorphingDialogContext);
  if (!ctx) throw new Error('MorphingDialog components must be used within MorphingDialog');
  return ctx;
}

type MorphingDialogProps = {
  children: ReactNode;
  transition?: { duration?: number; ease?: string };
};

export function MorphingDialog({ children }: MorphingDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.body.classList.add('modal-open');
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('modal-open');
    };
  }, [isOpen]);

  return (
    <MorphingDialogContext.Provider value={{ isOpen, setIsOpen, triggerRef, contentRef }}>
      {children}
    </MorphingDialogContext.Provider>
  );
}

export function MorphingDialogTrigger({ children, className = '' }: { children: ReactNode; className?: string }) {
  const { setIsOpen, triggerRef } = useMorphingDialog();
  return (
    <button
      ref={triggerRef as React.RefObject<HTMLButtonElement>}
      type="button"
      className={`morphing-trigger ${className}`}
      onClick={() => setIsOpen(true)}
      aria-haspopup="dialog"
    >
      {children}
    </button>
  );
}

export function MorphingDialogImage({
  src,
  alt,
  className = '',
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  return <img src={src} alt={alt} className={className} draggable={false} />;
}

export function MorphingDialogContainer({ children }: { children: ReactNode }) {
  const { isOpen, setIsOpen } = useMorphingDialog();
  if (!isOpen) return null;
  return (
    <div className="morphing-container" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && setIsOpen(false)}>
      {children}
    </div>
  );
}

export function MorphingDialogContent({ children, className = '' }: { children: ReactNode; className?: string }) {
  const { contentRef } = useMorphingDialog();
  return (
    <div ref={contentRef} className={`morphing-content ${className}`} role="dialog" aria-modal="true">
      {children}
    </div>
  );
}

export function MorphingDialogClose({ className = '' }: { className?: string }) {
  const { setIsOpen } = useMorphingDialog();
  return (
    <button
      type="button"
      className={`morphing-close ${className}`}
      onClick={() => setIsOpen(false)}
      aria-label="Close preview"
    >
      <X size={18} />
    </button>
  );
}

export function useMorphingDialogClose() {
  const { setIsOpen } = useMorphingDialog();
  return useCallback(() => setIsOpen(false), [setIsOpen]);
}
