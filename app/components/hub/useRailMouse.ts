import { useEffect, useRef, useState, type RefObject } from 'react';

interface Drag {
  pointer: number;
  target: Element;
  x: number;
  y: number;
  left: number;
  lastX: number;
  time: number;
  speed: number;
}

// Os cards são cíclicos. A posição visual, e não a ordem no DOM, define o encaixe.
function nearestStop(rail: HTMLElement, destination: number) {
  const positions = Array.from(rail.querySelectorAll<HTMLElement>('.is-card'), card => card.offsetLeft);
  const first = Math.min(...positions);
  const end = rail.scrollWidth - rail.clientWidth;
  return positions.reduce((best, left) => {
    const stop = Math.min(left - first, end);
    return Math.abs(stop - destination) < Math.abs(best - destination) ? stop : best;
  }, 0);
}

export function useRailMouse(stage: RefObject<HTMLDivElement | null>, busy: RefObject<boolean>) {
  const [pressing, setPressing] = useState(false);
  const cancelMouse = useRef<() => void>(() => {});

  useEffect(() => {
    const rail = stage.current;
    if (!rail) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let drag: Drag | undefined;
    let ignoreClick = false;
    let frame = 0;
    let wheelTimer = 0;

    const interrupt = () => {
      window.clearTimeout(wheelTimer);
      cancelAnimationFrame(frame);
    };

    // Desliga o snap só enquanto o mouse controla scrollLeft. Ao chegar ao
    // ponto de encaixe, o navegador reassume (inclusive no touch e trackpad).
    const settle = (offset: number) => {
      interrupt();
      const start = rail.scrollLeft;
      const target = nearestStop(rail, start + offset);
      const duration = Math.min(300, 140 + Math.abs(target - start) * .5);
      const began = performance.now();
      const tick = (now: number) => {
        const t = reduced.matches || start === target ? 1 : Math.min(1, Math.max(0, now - began) / duration);
        rail.scrollLeft = start + (target - start) * (1 - (1 - t) ** 3);
        if (t < 1) frame = requestAnimationFrame(tick);
        else delete rail.dataset.moving;
      };
      tick(began);
    };

    const release = () => {
      if (!drag) return;
      const capture = drag;
      drag = undefined;
      if (capture.target.hasPointerCapture(capture.pointer)) {
        capture.target.releasePointerCapture(capture.pointer);
      }
      delete rail.dataset.grabbing;
      setPressing(false);
    };

    const cancel = () => {
      interrupt();
      if (drag) ignoreClick = true;
      release();
      delete rail.dataset.moving;
    };
    cancelMouse.current = cancel;

    const down = (e: PointerEvent) => {
      ignoreClick = false;
      if (e.pointerType !== 'mouse') {
        if (rail.hasAttribute('data-moving')) cancel();
        return;
      }
      if (!e.isPrimary || e.button !== 0 || rail.scrollWidth <= rail.clientWidth) return;
      if (busy.current) {
        ignoreClick = true;
        return;
      }
      interrupt();
      e.preventDefault();
      // A captura no próprio card preserva o clique e segue o mouse fora da fileira.
      const target = (e.target as Element).closest('.is-card') ?? rail;
      target.setPointerCapture(e.pointerId);
      drag = {
        pointer: e.pointerId, target, x: e.clientX, y: e.clientY, left: rail.scrollLeft,
        lastX: e.clientX, time: e.timeStamp, speed: 0,
      };
      rail.dataset.grabbing = '';
      setPressing(true);
    };

    const move = (e: PointerEvent) => {
      if (!drag) {
        if (e.pointerType === 'mouse') delete rail.dataset.afterDrag;
        return;
      }
      if (drag.pointer !== e.pointerId) return;
      const dx = drag.x - e.clientX;
      if (!ignoreClick) {
        if (Math.hypot(dx, drag.y - e.clientY) <= 6) return;
        ignoreClick = true;
        rail.dataset.moving = '';
        rail.dataset.afterDrag = '';
      }
      rail.scrollLeft = drag.left + dx;
      const dt = Math.max(1, e.timeStamp - drag.time);
      drag.speed = .6 * ((drag.lastX - e.clientX) / dt) + .4 * drag.speed;
      drag.lastX = e.clientX;
      drag.time = e.timeStamp;
    };

    const up = (e: PointerEvent) => {
      if (drag?.pointer !== e.pointerId) return;
      // Um movimento curto ou parado antes de soltar não deve lançar a fila.
      const speed = !reduced.matches && e.timeStamp - drag.time < 80 ? drag.speed : 0;
      const limit = Math.min(240, Math.abs(drag.x - drag.lastX));
      release();
      if (rail.hasAttribute('data-moving')) settle(Math.max(-limit, Math.min(limit, speed * 110)));
    };

    const blockClick = (e: MouseEvent) => {
      if (!ignoreClick || e.detail === 0) return;
      e.preventDefault();
      e.stopPropagation();
    };

    const wheel = (e: WheelEvent) => {
      if (busy.current || drag || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
      if (Math.abs(e.deltaX) >= Math.abs(e.deltaY)) {
        if (rail.hasAttribute('data-moving')) cancel();
        return;
      }
      const left = rail.scrollLeft;
      const end = rail.scrollWidth - rail.clientWidth;
      if (e.deltaY < 0 ? left <= 0 : left >= end) return;
      e.preventDefault();
      interrupt();
      const unit = e.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16
        : e.deltaMode === WheelEvent.DOM_DELTA_PAGE ? rail.clientWidth : 1;
      const delta = e.deltaY * unit;
      rail.dataset.moving = '';
      rail.scrollLeft = left + delta;
      // Favorece o próximo encaixe mesmo se um passo da roda medir menos de meio card.
      wheelTimer = window.setTimeout(() => settle(Math.sign(delta) * Math.min(60, Math.abs(delta))), 110);
    };

    const listeners = new AbortController();
    const { signal } = listeners;
    rail.addEventListener('pointerdown', down, { signal });
    rail.addEventListener('pointermove', move, { signal });
    rail.addEventListener('pointerup', up, { signal });
    rail.addEventListener('pointercancel', cancel, { signal });
    rail.addEventListener('lostpointercapture', up, { signal });
    rail.addEventListener('click', blockClick, { capture: true, signal });
    rail.addEventListener('wheel', wheel, { passive: false, signal });
    window.addEventListener('blur', cancel, { signal });
    return () => {
      listeners.abort();
      cancel();
    };
  }, [stage, busy]);

  return { pressing, cancelMouse };
}
