'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

type AnimatedBackgroundProps = {
  children: ReactNode;
  defaultValue?: string;
  className?: string;
  activeClassName?: string;
  enableHover?: boolean;
  onValueChange?: (value: string) => void;
};

export function AnimatedBackground({
  children,
  defaultValue,
  className = '',
  enableHover = false,
  onValueChange,
}: AnimatedBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState<string | null>(defaultValue ?? null);
  const [style, setStyle] = useState<{ left: number; width: number; opacity: number }>({ left: 0, width: 0, opacity: 0 });

  const updatePosition = (id: string | null) => {
    const container = containerRef.current;
    if (!container || !id) {
      setStyle((prev) => ({ ...prev, opacity: 0 }));
      return;
    }
    const target = container.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`);
    if (!target) return;
    setStyle({ left: target.offsetLeft, width: target.offsetWidth, opacity: 1 });
  };

  useEffect(() => {
    updatePosition(activeId);
    const onResize = () => updatePosition(activeId);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId]);

  useEffect(() => {
    const t = window.setTimeout(() => updatePosition(activeId), 60);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleEnter = (id: string) => {
    if (enableHover) {
      setActiveId(id);
      onValueChange?.(id);
    }
  };

  const handleClick = (id: string) => {
    setActiveId(id);
    onValueChange?.(id);
  };

  return (
    <div
      ref={containerRef}
      className={`animated-background ${className}`}
      onMouseLeave={() => {
        if (enableHover && defaultValue) {
          setActiveId(defaultValue);
          onValueChange?.(defaultValue);
        }
      }}
    >
      <span
        className="animated-background-pill"
        style={{
          transform: `translateX(${style.left}px)`,
          width: style.width,
          opacity: style.opacity,
        }}
        aria-hidden="true"
      />
      <div
        className="animated-background-inner"
        onMouseOver={(e) => {
          const el = (e.target as HTMLElement).closest<HTMLElement>('[data-id]');
          if (el?.dataset.id) handleEnter(el.dataset.id);
        }}
        onClick={(e) => {
          const el = (e.target as HTMLElement).closest<HTMLElement>('[data-id]');
          if (el?.dataset.id) handleClick(el.dataset.id);
        }}
      >
        {children}
      </div>
    </div>
  );
}
