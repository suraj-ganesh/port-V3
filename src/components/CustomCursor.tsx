import { useEffect, useRef } from 'react';

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    const labelEl = labelRef.current;
    if (!cursor || !labelEl || window.matchMedia('(pointer: coarse)').matches) return;

    document.documentElement.classList.add('has-custom-cursor');

    const sync = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      const host = target?.closest<HTMLElement>('[data-cursor-label]');
      const text = document.body.dataset.cursorLabel || host?.dataset.cursorLabel || '';
      const tone = document.body.dataset.cursorTone || host?.dataset.cursorTone || '';

      cursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      cursor.classList.remove('is-hidden');
      if (labelEl.textContent !== text) labelEl.textContent = text;
      cursor.classList.toggle('is-hovering', Boolean(target?.closest('a, button, input, textarea')) || Boolean(text));
      cursor.classList.toggle('has-label', Boolean(text));
      if (tone) cursor.dataset.tone = tone;
      else delete cursor.dataset.tone;
    };

    const hide = () => cursor.classList.add('is-hidden');
    const clear = () => {
      delete document.body.dataset.cursorLabel;
      delete document.body.dataset.cursorTone;
    };

    window.addEventListener('pointermove', sync, { passive: true });
    window.addEventListener('pointerover', sync, { passive: true });
    document.addEventListener('pointerleave', hide);
    window.addEventListener('blur', clear);

    return () => {
      clear();
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', sync);
      window.removeEventListener('pointerover', sync);
      document.removeEventListener('pointerleave', hide);
      window.removeEventListener('blur', clear);
    };
  }, []);

  return (
    <div className="custom-cursor is-hidden" ref={cursorRef} aria-hidden="true">
      <span className="custom-cursor-dot" />
      <span className="custom-cursor-label" ref={labelRef} />
    </div>
  );
}
