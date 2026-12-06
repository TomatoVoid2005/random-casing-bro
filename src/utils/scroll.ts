import { useEffect, useState } from 'react';
import { SITE_CONFIG } from '../config/siteConfig';

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (SITE_CONFIG.motion.reducedMotionOverride === 'reduce') return true;
    if (SITE_CONFIG.motion.reducedMotionOverride === 'no-preference') return false;
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (SITE_CONFIG.motion.reducedMotionOverride !== 'system') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

export function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: true }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: true }) ||
      canvas.getContext('webgl');
    if (!gl) return false;
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugInfo) {
      const renderer = String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '');
      if (/swiftshader|llvmpipe|basic render|software/i.test(renderer)) {
        return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}

export function scrollToTarget(selectorOrY: string | number, durationMs = 900) {
  const reduced =
    SITE_CONFIG.motion.reducedMotionOverride === 'reduce' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let targetY = 0;
  if (typeof selectorOrY === 'number') {
    targetY = selectorOrY;
  } else {
    const el = document.querySelector(selectorOrY);
    if (!el) return;
    const rect = el.getBoundingClientRect();
    targetY = rect.top + window.scrollY;
  }

  if (reduced || durationMs <= 0) {
    window.scrollTo(0, targetY);
    return;
  }

  const startY = window.scrollY;
  const delta = targetY - startY;
  const startTime = performance.now();

  const easeKeynote = (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const step = (now: number) => {
    const progress = Math.min(1, (now - startTime) / durationMs);
    window.scrollTo(0, startY + delta * easeKeynote(progress));
    if (progress < 1) {
      requestAnimationFrame(step);
    }
  };
  requestAnimationFrame(step);
}

export function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
