'use client';

import dynamic from 'next/dynamic';
import { createPortal } from 'react-dom';
import {
  Component,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ErrorInfo,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import type { GazeAim } from './RiggedCharacterScene';

export type { GazeAim } from './RiggedCharacterScene';

type HeroSceneProps = {
  onReady?: () => void;
  gazePreset?: GazeAim | null;
};

type SceneErrorBoundaryProps = {
  children: ReactNode;
  onError: () => void;
};

type SceneErrorBoundaryState = { failed: boolean };

const RiggedCharacterScene = dynamic(
  () => import('./RiggedCharacterScene').then((module) => module.RiggedCharacterScene),
  { ssr: false },
);

class SceneErrorBoundary extends Component<SceneErrorBoundaryProps, SceneErrorBoundaryState> {
  state: SceneErrorBoundaryState = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Unable to load the interactive character scene.', error, info);
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

export function HeroScene({ onReady, gazePreset = null }: HeroSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const gazeRef = useRef<GazeAim>({ yaw: 0, pitch: 0 });
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);
  const [activated, setActivated] = useState(false);
  const [rendered, setRendered] = useState(false);

  useLayoutEffect(() => {
    setPortalTarget(document.body);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setActivated(true);
        observer.disconnect();
      }
    }, { rootMargin: '160px' });
    observer.observe(container);
    return () => observer.disconnect();
  });

  useEffect(() => {
    const updatePointerAim = (event: PointerEvent) => {
      if (!window.matchMedia('(pointer: fine)').matches) return;
      const x = event.clientX / window.innerWidth;
      const y = event.clientY / window.innerHeight;
      gazeRef.current = {
        yaw: clamp((x - 0.5) * 30, -15, 15),
        pitch: clamp((0.5 - y) * 18, -9, 9),
      };
    };
    const resetAim = () => {
      gazeRef.current = { yaw: 0, pitch: 0 };
    };
    window.addEventListener('pointermove', updatePointerAim, { passive: true });
    document.addEventListener('mouseleave', resetAim);
    return () => {
      window.removeEventListener('pointermove', updatePointerAim);
      document.removeEventListener('mouseleave', resetAim);
    };
  }, []);

  const handleReady = useCallback(() => {
    setRendered(true);
    onReady?.();
  }, [onReady]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      window.dispatchEvent(new CustomEvent('character:trigger-wave'));
      return;
    }

    const current = gazeRef.current;
    let next: GazeAim | null = null;
    if (event.key === 'ArrowLeft') next = { ...current, yaw: clamp(current.yaw - 5, -15, 15) };
    if (event.key === 'ArrowRight') next = { ...current, yaw: clamp(current.yaw + 5, -15, 15) };
    if (event.key === 'ArrowUp') next = { ...current, pitch: clamp(current.pitch + 4, -9, 9) };
    if (event.key === 'ArrowDown') next = { ...current, pitch: clamp(current.pitch - 4, -9, 9) };
    if (event.key === 'Home') next = { yaw: 0, pitch: 0 };
    if (!next) return;
    event.preventDefault();
    gazeRef.current = next;
  };

  if (!portalTarget) return null;

  return createPortal(
    <div
      className={`hero-character ${rendered ? 'is-rendered' : ''}`}
      ref={containerRef}
      role="group"
      tabIndex={0}
      aria-label="Interactive portrait of Suraj Ganesh"
      aria-description="Move the pointer to guide the character's head and eyes. Press Enter or Space to make the character wave hello. Use arrow keys to adjust its gaze and Home to reset."
      onFocus={() => setActivated(true)}
      onKeyDown={handleKeyDown}
    >
      {activated && (
        <SceneErrorBoundary onError={handleReady}>
          <RiggedCharacterScene
            gazeRef={gazeRef}
            gazePreset={gazePreset}
            onReady={handleReady}
          />
        </SceneErrorBoundary>
      )}
      <img
        className="hero-character-art"
        src="/media/hero/character.webp"
        alt=""
        aria-hidden="true"
        width={642}
        height={1448}
        decoding="async"
        fetchPriority="high"
        draggable={false}
        onLoad={onReady}
        onError={onReady}
      />
    </div>,
    portalTarget,
  );
}
