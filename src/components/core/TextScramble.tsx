'use client';

import { useEffect, useRef, useState } from 'react';

const CHARS = '!<>-_\\/[]{}=+*^?#________';

type TextScrambleProps = {
  children: string;
  className?: string;
  as?: 'span' | 'div' | 'p';
  speed?: number;
  trigger?: boolean;
  playOnMount?: boolean;
  delay?: number;
  onScrambleComplete?: () => void;
  onHoverStart?: () => void;
};

export function TextScramble({
  children,
  className,
  as = 'span',
  trigger,
  playOnMount = false,
  delay = 0,
  onScrambleComplete,
  onHoverStart,
}: TextScrambleProps) {
  const [display, setDisplay] = useState(children);
  const frameRef = useRef(0);
  const queueRef = useRef<Array<{ from: string; to: string; start: number; end: number; char: string }>>([]);
  const rafRef = useRef<number | null>(null);
  const timeoutRef = useRef<number | null>(null);
  const mountedRef = useRef(false);
  const displayRef = useRef(children);
  displayRef.current = display;

  const scramble = (newText: string) => {
    const oldText = displayRef.current.replace(/<[^>]*>/g, '');
    const length = Math.max(oldText.length, newText.length);
    const queue = [];
    for (let i = 0; i < length; i += 1) {
      const from = oldText[i] || '';
      const to = newText[i] || '';
      const start = Math.floor(Math.random() * 22);
      const end = start + Math.floor(Math.random() * 22);
      queue.push({ from, to, start, end, char: '' });
    }
    queueRef.current = queue;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    frameRef.current = 0;
    const update = () => {
      let output = '';
      let complete = 0;
      for (const item of queueRef.current) {
        if (frameRef.current >= item.end) {
          complete += 1;
          output += item.to;
        } else if (frameRef.current >= item.start) {
          if (!item.char || Math.random() < 0.28) {
            item.char = CHARS[Math.floor(Math.random() * CHARS.length)];
          }
          output += `<span class="text-scramble-dud">${item.char}</span>`;
        } else {
          output += item.from;
        }
      }
      setDisplay(output);
      if (complete === queueRef.current.length) {
        onScrambleComplete?.();
      } else {
        frameRef.current += 1;
        rafRef.current = requestAnimationFrame(update);
      }
    };
    update();
  };

  useEffect(() => {
    if (playOnMount && !mountedRef.current) {
      mountedRef.current = true;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) return;
      timeoutRef.current = window.setTimeout(() => scramble(children), delay);
    }
    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playOnMount]);

  useEffect(() => {
    if (trigger) scramble(children);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trigger]);

  const Tag = as as 'span';

  return (
    <Tag
      className={className}
      onMouseEnter={() => onHoverStart?.()}
      dangerouslySetInnerHTML={{ __html: display }}
      aria-label={children}
    />
  );
}

export function ScrambleText({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  return (
    <TextScramble className={className} playOnMount delay={delay}>
      {text}
    </TextScramble>
  );
}
