import { useEffect, useRef } from 'react';
import { track } from './metrics.js';

// Gestos táctiles (deslizar y mantener pulsado). Siempre son un atajo: cada gesto tiene un botón visible
// equivalente (WCAG 2.5.1), así que nada esencial depende de ellos. En "Modo botones" se desactivan.
export const gesturesOn = () => !document.documentElement.classList.contains('gestures-off');

function vibrate() { try { navigator.vibrate?.(15); } catch { /* sin vibración */ } }

/** Deslizar sobre un elemento: onLeft / onRight / onDown (umbral 60 px, mayormente en un eje). */
export function useSwipe(ref, { onLeft, onRight, onDown, name = 'deslizar' }) {
  const h = useRef({}); h.current = { onLeft, onRight, onDown };
  useEffect(() => {
    const el = ref.current; if (!el) return undefined;
    let x0 = null, y0 = null, id = null;
    const down = (e) => { if (e.pointerType === 'mouse' || !gesturesOn()) return; x0 = e.clientX; y0 = e.clientY; id = e.pointerId; };
    const up = (e) => {
      if (x0 === null || e.pointerId !== id) return;
      const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
      const ax = Math.abs(dx), ay = Math.abs(dy);
      let fn = null, dir = '';
      if (ax > 60 && ax > ay * 1.5) { fn = dx < 0 ? h.current.onLeft : h.current.onRight; dir = dx < 0 ? 'izquierda' : 'derecha'; }
      else if (dy > 80 && ay > ax * 1.5 && window.scrollY <= 0) { fn = h.current.onDown; dir = 'abajo'; }
      if (fn) { vibrate(); track('gesto', `${name}: ${dir}`); fn(); }
    };
    const cancel = () => { x0 = null; };
    el.addEventListener('pointerdown', down); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', cancel);
    return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', cancel); };
  }, [ref]);
}

/** Mantener pulsado 550 ms (solo táctil). Devuelve props para el elemento. */
export function useLongPress(onLong, name = 'mantener pulsado') {
  const t = useRef(); const fired = useRef(false);
  const clear = () => clearTimeout(t.current);
  return {
    onPointerDown: (e) => {
      if (e.pointerType === 'mouse' || !gesturesOn()) return;
      fired.current = false;
      t.current = setTimeout(() => { fired.current = true; vibrate(); track('gesto', name); onLong(); }, 550);
    },
    onPointerUp: clear, onPointerLeave: clear, onPointerCancel: clear,
    onContextMenu: (e) => { if (fired.current) e.preventDefault(); },
  };
}
