// Layered 3D parallax for the web (no-op on native).
//
// Each registered layer gets a transform driven by a smoothed "tilt" value:
//   - mouse position over the container (desktop)
//   - finger drag (all phones)
//   - device tilt via deviceorientation (Android; iOS needs a permission
//     prompt, which we deliberately don't show, so iPhones use touch-drag)
//   - a slow idle drift when there is no input, so the depth is always visible
//
// Styles are written straight to the DOM nodes inside one requestAnimationFrame
// loop, so React never re-renders while animating. Honours prefers-reduced-motion.
//
// Layer config:
//   { move: px of travel (negative = opposite direction), rotate: deg,
//     float: px of gentle bob, phase: radians, scale: number,
//     sheen: true  -> moving light reflection instead of a transform }

import { useCallback, useEffect, useRef } from 'react';
import { Platform } from 'react-native';

const isWeb = Platform.OS === 'web' && typeof window !== 'undefined';
const clamp = (v) => Math.max(-1, Math.min(1, v));

export function useParallax(config) {
  const containerRef = useRef(null);
  const nodes = useRef({});
  const refFns = useRef({});
  const configRef = useRef(config);
  configRef.current = config;

  // Stable ref callback per layer name
  const layer = useCallback((name) => {
    if (!refFns.current[name]) {
      refFns.current[name] = (node) => {
        nodes.current[name] = node;
      };
    }
    return refFns.current[name];
  }, []);

  useEffect(() => {
    if (!isWeb) return undefined;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return undefined;

    const s = { x: 0, y: 0, tx: 0, ty: 0, source: 'idle', lastInput: 0 };
    const start = performance.now();
    const container = containerRef.current;

    const fromPointer = (e) => {
      if (!container) return;
      const r = container.getBoundingClientRect();
      s.tx = clamp(((e.clientX - r.left) / r.width) * 2 - 1);
      s.ty = clamp(((e.clientY - r.top) / r.height) * 2 - 1);
      s.source = 'pointer';
      s.lastInput = performance.now();
    };
    const onPointerLeave = () => {
      if (s.source === 'pointer') s.source = 'idle';
    };
    const onOrientation = (e) => {
      if (e.gamma == null || e.beta == null) return;
      // Ignore while the user is actively dragging
      if (s.source === 'pointer' && performance.now() - s.lastInput < 1500) return;
      s.tx = clamp(e.gamma / 25); // left/right
      s.ty = clamp((e.beta - 45) / 25); // natural holding angle ≈ 45°
      s.source = 'device';
    };

    container?.addEventListener('pointermove', fromPointer);
    container?.addEventListener('pointerdown', fromPointer);
    container?.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('deviceorientation', onOrientation);

    let raf = 0;
    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      if (document.hidden) return;
      const t = (now - start) / 1000;

      // Drift back to idle motion a few seconds after the last touch
      if (s.source === 'pointer' && now - s.lastInput > 2500) s.source = 'idle';
      if (s.source === 'idle') {
        s.tx = Math.sin(t * 0.55) * 0.5;
        s.ty = Math.sin(t * 0.4 + 1) * 0.28;
      }
      s.x += (s.tx - s.x) * 0.07;
      s.y += (s.ty - s.y) * 0.07;

      const cfg = configRef.current;
      Object.keys(cfg).forEach((name) => {
        const node = nodes.current[name];
        if (!node || !node.style) return;
        const c = cfg[name];
        if (c.sheen) {
          const p = 45 + s.x * 22;
          node.style.backgroundImage = `linear-gradient(115deg, rgba(255,255,255,0) ${p - 16}%, rgba(255,255,255,0.32) ${p}%, rgba(255,255,255,0) ${p + 16}%)`;
          return;
        }
        const bob = c.float ? Math.sin(t * 1.05 + (c.phase || 0)) * c.float : 0;
        const rot = c.rotate || 0;
        node.style.transform =
          `perspective(900px) translate3d(${(s.x * c.move).toFixed(2)}px, ${(s.y * c.move * 0.8 + bob).toFixed(2)}px, 0)` +
          (rot ? ` rotateY(${(s.x * rot).toFixed(2)}deg) rotateX(${(-s.y * rot).toFixed(2)}deg)` : '') +
          (c.scale ? ` scale(${c.scale})` : '');
      });
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      container?.removeEventListener('pointermove', fromPointer);
      container?.removeEventListener('pointerdown', fromPointer);
      container?.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('deviceorientation', onOrientation);
    };
  }, []);

  return { containerRef, layer };
}

export default useParallax;
