'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

type CursorProps = {
  children: ReactNode;
  className?: string;
  attachToParent?: boolean;
  variants?: {
    initial?: Record<string, number | string>;
    animate?: Record<string, number | string>;
    exit?: Record<string, number | string>;
  };
  transition?: { duration?: number; ease?: string };
};

export function Cursor({ children, className = '', attachToParent = false }: CursorProps) {
  const parentRef = useRef<HTMLElement | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [visible, setVisible] = useState(false);
  const rafRef = useRef<number | null>(null);
  const targetRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer) return;

    const findParent = () => {
      const el = document.querySelector<HTMLElement>('[data-cursor-parent]');
      parentRef.current = el;
      return el;
    };

    const parent = findParent() || document.body;

    const onMove = (e: PointerEvent) => {
      const rect = parent.getBoundingClientRect();
      targetRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      setVisible(true);
      if (rafRef.current === null) {
        const step = () => {
          currentRef.current.x += (targetRef.current.x - currentRef.current.x) * 0.22;
          currentRef.current.y += (targetRef.current.y - currentRef.current.y) * 0.22;
          setPos({ x: currentRef.current.x, y: currentRef.current.y });
          rafRef.current = requestAnimationFrame(step);
        };
        rafRef.current = requestAnimationFrame(step);
      }
    };

    const onLeave = () => setVisible(false);

    const targetEl: HTMLElement = attachToParent && parentRef.current ? parentRef.current : document.body;
    targetEl.addEventListener('pointermove', onMove as EventListener, { passive: true });
    targetEl.addEventListener('pointerleave', onLeave as EventListener);

    return () => {
      targetEl.removeEventListener('pointermove', onMove as EventListener);
      targetEl.removeEventListener('pointerleave', onLeave as EventListener);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [attachToParent]);

  if (!visible) return null;

  return (
    <div
      className={`cursor-follow ${className}`}
      style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0)` }}
      aria-hidden="true"
    >
      {children}
    </div>
  );
}

export function HoverNameCursor({ label, color = '#c40002' }: { label: string; color?: string }) {
  return (
    <Cursor attachToParent>
      <div className="hover-name-cursor">
        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="26" viewBox="0 0 26 31" aria-hidden="true">
          <path
            fill={color}
            fillRule="evenodd"
            stroke="#fff"
            strokeLinecap="square"
            strokeWidth="2"
            d="M21.993 14.425 2.549 2.935l4.444 23.108 4.653-10.002z"
            clipRule="evenodd"
          />
        </svg>
        <span className="hover-name-label" style={{ background: color }}>
          {label}
        </span>
      </div>
    </Cursor>
  );
}
