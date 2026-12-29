export type Cleanup = () => void;

interface PillBody {
  el: HTMLElement;
  w: number;
  h: number;
  tilt: number;
  restX: number;
  restY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  va: number;
  e: number;
  bounces: number;
  settling: boolean;
  awake: boolean;
  startAt: number;
  grabbed: boolean;
  dragDist: number;
  lastPX: number;
  lastPY: number;
  lastPT: number;
  offX: number;
  offY: number;
  row: number;
  stall: number;
}

const TILTS = [-16, -7, 5, 13, 19, -11, 8];
const GRAVITY = 1500;
const MAX_FALL = 1500;
const STEP_DT = 1 / 60;
const SUBSTEPS = 3;

const rand = (a: number, b: number) => a + Math.random() * (b - a);

function clampPillX(fieldW: number, b: PillBody, v: number): number {
  return Math.min(Math.max(v, -b.w * 0.4), Math.max(0, fieldW - b.w * 0.6));
}

interface Metrics {
  fieldW: number;
  fieldH: number;
  letters: Array<{ l: number; r: number; top: number }>;
  nameTop: number;
  nameH: number;
}

function measureLetters(nameEl: HTMLElement): Metrics['letters'] {
  const boxes: Array<{ l: number; r: number; top: number }> = [];
  const walker = document.createTreeWalker(nameEl, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  let n = walker.nextNode();
  while (n) {
    if (n.textContent && n.textContent.length) nodes.push(n as Text);
    n = walker.nextNode();
  }
  const range = document.createRange();
  for (const node of nodes) {
    const len = node.data.length;
    for (let i = 0; i < len; i += 1) {
      const ch = node.data[i];
      if (ch === ' ' || ch === '\n') continue;
      try {
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const r = range.getClientRects()[0];
        if (r && r.width > 0) boxes.push({ l: r.left, r: r.right, top: r.top });
      } catch {
        /* ignore */
      }
    }
  }
  range.detach?.();
  return boxes;
}

export type ContactPillsOptions = {
  autoDrop?: boolean;
};

export function initContactPills(
  field: HTMLElement,
  nameEl: HTMLElement | null,
  options?: ContactPillsOptions,
): Cleanup & { drop: () => void } {
  const pills = Array.from(field.querySelectorAll<HTMLElement>('.cg-pill'));
  if (!pills.length) {
    return Object.assign(() => undefined, { drop: () => undefined });
  }

  const bodies: PillBody[] = pills.map((el, i) => ({
    el,
    w: 0,
    h: 0,
    tilt: TILTS[i % TILTS.length],
    restX: 0,
    restY: 0,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    angle: 0,
    va: 0,
    e: 0.42,
    bounces: 0,
    settling: false,
    awake: false,
    startAt: 0,
    grabbed: false,
    dragDist: 0,
    lastPX: 0,
    lastPY: 0,
    lastPT: 0,
    offX: 0,
    offY: 0,
    row: 0,
    stall: 0,
  }));

  let raf = 0;
  let running = false;
  let dead = false;
  let hasDropped = false;
  let metrics: Metrics = { fieldW: 0, fieldH: 0, letters: [], nameTop: 0, nameH: 0 };

  const floorY = (cx: number): number => {
    const { letters, nameTop } = metrics;
    let best = Infinity;
    for (const b of letters) {
      if (cx >= b.l - 2 && cx <= b.r + 2 && b.top < best) best = b.top;
    }
    if (!Number.isFinite(best)) best = nameTop > 0 ? nameTop - 16 : metrics.fieldH - 16;
    return best;
  };

  const rotExtents = (b: PillBody) => {
    const rad = (b.angle * Math.PI) / 180;
    const c = Math.abs(Math.cos(rad));
    const s = Math.abs(Math.sin(rad));
    return {
      hx: (b.w * c + b.h * s) / 2,
      hy: (b.w * s + b.h * c) / 2,
    };
  };

  const paint = (b: PillBody) => {
    if (metrics.fieldW > 0) {
      const cx = clampPillX(metrics.fieldW, b, b.x);
      if (cx !== b.x) b.x = cx;
    }
    b.el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) rotate(${b.angle.toFixed(2)}deg)`;
  };

  const layout = () => {
    const fr = field.getBoundingClientRect();
    const letters = nameEl ? measureLetters(nameEl) : [];
    const nr = nameEl?.getBoundingClientRect();
    // Keep a strict 16px buffer above the SURAJ GANESH lettering so pills never overlap text
    const capTop = nr ? Math.max(80, nr.top - fr.top - 16) : Math.max(80, fr.height - 16);
    metrics = {
      fieldW: fr.width,
      fieldH: fr.height,
      letters: letters.map((b) => ({
        l: b.l - fr.left,
        r: b.r - fr.left,
        top: capTop,
      })),
      nameTop: nr ? nr.top - fr.top : fr.height,
      nameH: nr ? nr.height : 0,
    };

    const n = bodies.length;
    const GAP = 14;

    bodies.forEach((b) => {
      b.w = b.el.offsetWidth || 120;
      b.h = b.el.offsetHeight || 44;
    });

    const halfExt = (b: PillBody) => {
      const t = (b.tilt * Math.PI) / 180;
      return (b.w * Math.abs(Math.cos(t)) + b.h * Math.abs(Math.sin(t))) / 2;
    };
    const halfExtY = (b: PillBody) => {
      const t = (b.tilt * Math.PI) / 180;
      return (b.w * Math.abs(Math.sin(t)) + b.h * Math.abs(Math.cos(t))) / 2;
    };

    // Pack into non-overlapping rows based on actual rotated pill widths
    const usableW = Math.max(220, metrics.fieldW - 24);
    let rowIdx = 0;
    let rowCursor = 12;
    const rows: PillBody[][] = [[]];
    for (let i = 0; i < n; i += 1) {
      const b = bodies[i];
      const extW = halfExt(b) * 2;
      if (rows[rowIdx].length > 0 && rowCursor + extW + GAP > usableW) {
        rowIdx += 1;
        rows[rowIdx] = [];
        rowCursor = 12;
      }
      b.row = rowIdx;
      rows[rowIdx].push(b);
      rowCursor += extW + GAP;
    }

    rows.forEach((rowBodies) => {
      const totalRowW = rowBodies.reduce((sum, b) => sum + halfExt(b) * 2, 0) + GAP * Math.max(0, rowBodies.length - 1);
      let cursorX = Math.max(12, (metrics.fieldW - totalRowW) / 2);
      rowBodies.forEach((b) => {
        const hx = halfExt(b);
        b.restX = Math.min(Math.max(cursorX + hx - b.w / 2, 8), Math.max(8, metrics.fieldW - b.w - 8));
        cursorX += hx * 2 + GAP;
      });
    });

    const rowHeight = bodies.reduce((m, b) => Math.max(m, halfExtY(b) * 2), 48) + 12;
    bodies.forEach((b) => {
      const hy = halfExtY(b);
      const extraLift = hy - b.h / 2;
      const rowLift = b.row * rowHeight;
      const cx = b.restX + b.w / 2;
      b.restY = Math.max(8, floorY(cx) - b.h - extraLift - rowLift);
      if (!b.awake && !b.grabbed && hasDropped) {
        b.x = b.restX;
        b.y = b.restY;
        b.angle = b.tilt;
        paint(b);
      }
    });
  };

  const spawn = (b: PillBody, i: number, t0: number) => {
    const scatter = metrics.fieldW < 640 ? 20 : 120;
    b.x = Math.min(
      Math.max(b.restX + rand(-scatter, scatter), 0),
      Math.max(0, metrics.fieldW - b.w),
    );
    b.y = -b.h - 80 - i * 60 - rand(0, 100);
    b.vx = rand(-35, 35);
    b.vy = rand(0, 60);
    b.angle = b.tilt + (i % 2 === 0 ? rand(18, 48) : -rand(18, 48));
    b.va = rand(-1.2, 1.2);
    b.e = rand(0.28, 0.38);
    b.bounces = 0;
    b.settling = false;
    b.awake = true;
    b.startAt = t0 + 30 + i * 75 + rand(0, 60);
    b.el.style.opacity = '1';
    paint(b);
  };

  const step = (b: PillBody, dt: number) => {
    if (b.grabbed) return;
    if (b.settling) {
      const k = Math.min(1, 10 * dt);
      const d = ((b.tilt - b.angle + 540) % 360) - 180;
      b.angle += d * k;
      b.vx *= Math.max(0, 1 - 8 * dt);
      b.x += b.vx * dt;
      b.y += (b.restY - b.y) * Math.min(1, 12 * dt);
      if (Math.abs(d) < 0.4 && Math.abs(b.vx) < 12) {
        b.angle = b.tilt;
        b.vx = 0;
        b.x = Math.abs(b.x - b.restX) < 2 ? b.restX : b.x;
        b.y = b.restY;
        b.awake = false;
        b.settling = false;
      }
      paint(b);
      return;
    }

    b.vy = Math.min(b.vy + GRAVITY * dt, MAX_FALL);
    b.vx *= Math.max(0, 1 - 0.12 * dt);
    b.va *= Math.pow(0.5, dt);
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.angle += b.va * dt;

    const { hy } = rotExtents(b);
    const maxBottomY = floorY(b.x + b.w / 2) - (b.h / 2 + hy);
    if (b.y >= maxBottomY && b.vy > 0) {
      b.y = maxBottomY;
      b.vy = -b.vy * b.e;
      b.vx *= 0.82;
      b.va = b.va * 0.35 + (Math.random() - 0.5) * 1.4;
      b.bounces += 1;
      if (b.bounces >= 2 && Math.abs(b.vy) < 260) {
        b.vy = 0;
        b.settling = true;
      }
    }
    if (b.y > maxBottomY) b.y = maxBottomY;

    if (b.x < -b.w * 0.4) {
      b.x = -b.w * 0.4;
      b.vx = Math.abs(b.vx) * 0.5;
    } else if (b.x > metrics.fieldW - b.w * 0.6) {
      b.x = metrics.fieldW - b.w * 0.6;
      b.vx = -Math.abs(b.vx) * 0.5;
    }

    if (b.bounces > 0) {
      const topLimit = 4;
      if (b.y < topLimit) {
        b.y = topLimit;
        b.vy = Math.abs(b.vy) * 0.4;
      }
    }
    paint(b);
  };

  const collidePairs = (now: number) => {
    const n = bodies.length;
    const deflect = (
      a: PillBody,
      c: PillBody,
      s: number,
      overlap: number,
      cStatic: boolean,
      axis: 'x' | 'y',
    ) => {
      if (cStatic) {
        if (axis === 'x') a.x = clampPillX(metrics.fieldW, a, a.x - s * (overlap + 0.5));
        else a.y -= s * (overlap + 0.5);
        const rv = (axis === 'x' ? a.vx : a.vy) * s;
        if (rv > 0) {
          if (axis === 'x') a.vx -= s * rv * 1.4;
          else a.vy -= s * rv * 1.4;
        }
      } else {
        const push = overlap / 2 + 0.25;
        if (axis === 'x') {
          a.x = clampPillX(metrics.fieldW, a, a.x - s * push);
          c.x = clampPillX(metrics.fieldW, c, c.x + s * push);
        } else {
          a.y -= s * push;
          c.y += s * push;
        }
        const rav = axis === 'x' ? a.vx : a.vy;
        const rcv = axis === 'x' ? c.vx : c.vy;
        const rvn = (rav - rcv) * s;
        if (rvn > 0) {
          const imp = rvn * 0.675;
          if (axis === 'x') {
            a.vx -= s * imp;
            c.vx += s * imp;
          } else {
            a.vy -= s * imp;
            c.vy += s * imp;
          }
        }
      }
      a.va += (Math.random() - 0.5) * 0.9;
      if (!cStatic) c.va += (Math.random() - 0.5) * 0.9;
      paint(a);
      paint(c);
    };

    for (let i = 0; i < n; i += 1) {
      const a = bodies[i];
      if (!a.awake || a.grabbed || a.settling || now < a.startAt) continue;
      for (let j = i + 1; j < n; j += 1) {
        const c = bodies[j];
        if (c.grabbed || now < c.startAt) continue;
        const cStatic = !c.awake || c.settling;
        const ox = (a.w + c.w) / 2 - Math.abs(a.x + a.w / 2 - (c.x + c.w / 2));
        const oy = (a.h + c.h) / 2 - Math.abs(a.y + a.h / 2 - (c.y + c.h / 2));
        if (ox <= 0 || oy <= 0) continue;
        if (ox < oy) {
          deflect(a, c, a.x + a.w / 2 < c.x + c.w / 2 ? 1 : -1, ox, cStatic, 'x');
        } else {
          deflect(a, c, a.y + a.h / 2 < c.y + c.h / 2 ? 1 : -1, oy, cStatic, 'y');
        }
      }
    }
  };

  const separatePairs = (now: number) => {
    const MARGIN = 10;
    const n = bodies.length;
    for (let pass = 0; pass < 4; pass += 1) {
      for (let i = 0; i < n; i += 1) {
        const a = bodies[i];
        if (a.grabbed || now < a.startAt) continue;
        for (let j = i + 1; j < n; j += 1) {
          const c = bodies[j];
          if (c.grabbed || now < c.startAt) continue;
          const ea = rotExtents(a);
          const ec = rotExtents(c);
          const ax = a.x + a.w / 2;
          const ay = a.y + a.h / 2;
          const cx = c.x + c.w / 2;
          const cy = c.y + c.h / 2;
          const ox = ea.hx + ec.hx + MARGIN - Math.abs(ax - cx);
          const oy = ea.hy + ec.hy + MARGIN - Math.abs(ay - cy);
          if (ox <= 0 || oy <= 0) continue;

          const aStatic = !a.awake || a.settling;
          const cStatic = !c.awake || c.settling;

          if (ox < oy * 1.15) {
            const s = ax < cx ? -1 : 1;
            if (cStatic && !aStatic) {
              a.x = clampPillX(metrics.fieldW, a, a.x + s * (ox + 0.5));
            } else if (aStatic && !cStatic) {
              c.x = clampPillX(metrics.fieldW, c, c.x - s * (ox + 0.5));
            } else {
              a.x = clampPillX(metrics.fieldW, a, a.x + (s * ox) / 2);
              c.x = clampPillX(metrics.fieldW, c, c.x - (s * ox) / 2);
            }
          } else {
            // Never push a pill down below the text floor; always lift the upper pill upward
            if (ay <= cy) {
              if (!aStatic || cStatic) {
                a.y = Math.max(4, a.y - (oy + 0.5));
                a.vy = Math.min(a.vy, 0);
              } else {
                c.y = Math.max(4, c.y - (oy + 0.5));
              }
            } else {
              if (!cStatic || aStatic) {
                c.y = Math.max(4, c.y - (oy + 0.5));
                c.vy = Math.min(c.vy, 0);
              } else {
                a.y = Math.max(4, a.y - (oy + 0.5));
              }
            }
          }
          paint(a);
          paint(c);
        }
      }
      // Enforce floor boundary on every pill after each pass so nothing enters SURAJ GANESH
      for (let i = 0; i < n; i += 1) {
        const b = bodies[i];
        if (b.grabbed || now < b.startAt) continue;
        const { hy } = rotExtents(b);
        const maxY = floorY(b.x + b.w / 2) - (b.h / 2 + hy);
        if (b.y > maxY) {
          b.y = maxY;
          paint(b);
        }
      }
    }
  };

  const loop = () => {
    if (dead) return;
    const now = performance.now();
    let alive = false;

    for (const b of bodies) {
      if (!b.awake) continue;
      if (now < b.startAt) {
        alive = true;
        continue;
      }
      if (b.el.style.opacity !== '1') b.el.style.opacity = '1';
    }

    for (let s = 0; s < SUBSTEPS; s += 1) {
      for (const b of bodies) {
        if (!b.awake || b.grabbed || now < b.startAt) continue;
        step(b, STEP_DT / SUBSTEPS);
      }
      collidePairs(now);
    }
    separatePairs(now);

    for (const b of bodies) {
      if (!b.awake || b.grabbed || b.settling || now < b.startAt) {
        if (!b.awake) b.stall = 0;
        continue;
      }
      const slow = Math.hypot(b.vx, b.vy) < 150;
      b.stall = slow ? b.stall + 1 : 0;
      if (b.stall > 90 || (slow && now - b.startAt > 7000)) {
        const { hy } = rotExtents(b);
        const maxY = floorY(b.x + b.w / 2) - (b.h / 2 + hy);
        b.vx = 0;
        b.vy = 0;
        b.va = 0;
        b.angle = b.tilt;
        b.restX = b.x;
        b.restY = Math.min(b.y, maxY);
        b.y = b.restY;
        b.settling = true;
        b.stall = 0;
      }
    }

    for (const b of bodies) {
      if (b.awake) {
        alive = true;
        break;
      }
    }

    if (alive) {
      raf = requestAnimationFrame(loop);
    } else {
      running = false;
    }
  };

  const kick = () => {
    if (!running && !dead) {
      running = true;
      raf = requestAnimationFrame(loop);
    }
  };

  const toLocal = (cx: number, cy: number) => {
    const r = field.getBoundingClientRect();
    return { x: cx - r.left, y: cy - r.top };
  };

  const onMove = (e: PointerEvent) => {
    const b = bodies.find((v) => v.grabbed);
    if (!b) return;
    const p = toLocal(e.clientX, e.clientY);
    const now = performance.now();
    const dt = Math.max((now - b.lastPT) / 1000, 0.008);
    const tx = Math.min(
      Math.max(p.x - b.offX, -b.w * 0.5),
      Math.max(-b.w * 0.5, metrics.fieldW - b.w * 0.5),
    );
    const ty = Math.min(
      Math.max(p.y - b.offY, -(window.innerHeight || 800) * 0.5),
      metrics.fieldH + 120,
    );
    const nvx = ((tx - b.x) / dt + b.vx * 2) / 3;
    const nvy = ((ty - b.y) / dt + b.vy * 2) / 3;
    b.dragDist += Math.hypot(tx - b.lastPX, ty - b.lastPY);
    b.lastPX = tx;
    b.lastPY = ty;
    b.lastPT = now;
    b.x += (tx - b.x) * 0.45;
    b.y += (ty - b.y) * 0.45;
    b.vx = Math.max(-1400, Math.min(1400, nvx));
    b.vy = Math.max(-1400, Math.min(1400, nvy));
    b.angle = b.tilt + Math.max(-0.4, Math.min(0.4, b.vx * 0.0004));
    paint(b);
  };

  const onUp = () => {
    const b = bodies.find((v) => v.grabbed);
    if (!b) return;
    b.grabbed = false;
    b.el.style.zIndex = '';
    b.va = Math.max(-3, Math.min(3, b.vx * 0.003));
    b.bounces = 0;
    b.settling = false;
    b.awake = true;
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    kick();
  };

  const downs: Array<(e: PointerEvent) => void> = [];
  const clicks: Array<(e: MouseEvent) => void> = [];
  bodies.forEach((b) => {
    const down = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();
      const p = toLocal(e.clientX, e.clientY);
      b.grabbed = true;
      b.awake = true;
      b.settling = false;
      b.dragDist = 0;
      b.offX = p.x - b.x;
      b.offY = p.y - b.y;
      b.lastPX = b.x;
      b.lastPY = b.y;
      b.lastPT = performance.now();
      b.el.style.zIndex = '5';
      try {
        b.el.setPointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
      kick();
    };
    const click = (e: MouseEvent) => {
      if (b.dragDist > 8) {
        e.preventDefault();
        e.stopPropagation();
      }
      b.dragDist = 0;
    };
    b.el.addEventListener('pointerdown', down);
    b.el.addEventListener('click', click, true);
    downs.push(down);
    clicks.push(click);
  });

  const startDrop = () => {
    if (dead) return;
    field.setAttribute('data-pills-js', '1');
    layout();
    // If layout isn't ready yet (hidden/zero size), retry shortly.
    if (metrics.fieldW < 40 || metrics.fieldH < 40) {
      window.setTimeout(() => {
        if (!dead) startDrop();
      }, 80);
      return;
    }
    hasDropped = true;
    const t0 = performance.now();
    bodies.forEach((b, i) => spawn(b, i, t0));
    kick();
  };

  const onDropCustom = () => startDrop();
  field.addEventListener('contact-pills:drop', onDropCustom);

  let observer: IntersectionObserver | null = null;
  if (options?.autoDrop !== false) {
    observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          startDrop();
          observer?.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(field);
  }

  let resizeTimer = 0;
  const onResize = () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (!dead && hasDropped) layout();
    }, 250);
  };
  window.addEventListener('resize', onResize);

  const cleanup: Cleanup & { drop: () => void } = Object.assign(
    () => {
      dead = true;
      observer?.disconnect();
      field.removeEventListener('contact-pills:drop', onDropCustom);
      if (running) cancelAnimationFrame(raf);
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      field.removeAttribute('data-pills-js');
      bodies.forEach((b, i) => {
        b.el.removeEventListener('pointerdown', downs[i]);
        b.el.removeEventListener('click', clicks[i], true);
        b.el.style.transform = '';
        b.el.style.opacity = '';
        b.el.style.zIndex = '';
      });
    },
    { drop: startDrop },
  );

  return cleanup;
}
