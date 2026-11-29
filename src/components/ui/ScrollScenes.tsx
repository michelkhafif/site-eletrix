'use client';
import { useEffect } from 'react';

/**
 * Carrega as cenas ligadas à rolagem (GSAP + ScrollTrigger) só depois da primeira pintura: na primeira
 * interação da pessoa ou quando o navegador ficar livre após o carregamento. Com movimento reduzido, nada é
 * baixado: a página fica no estado final. Ver MOTION-SYSTEM.md.
 */
export function ScrollScenes() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const events = ['scroll', 'pointerdown', 'pointermove', 'touchstart', 'keydown'] as const;
    let stop: (() => void) | undefined;
    let started = false;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const unlisten = () => events.forEach((e) => window.removeEventListener(e, load));
    function load() {
      if (started || reduce.matches) return;
      started = true;
      unlisten();
      clearTimeout(timer);
      import('@/lib/scroll/run').then((m) => { if (!cancelled) stop = m.startScenes(); }).catch(() => { started = false; });
    }
    const later = () => { timer = setTimeout(load, 1800); };

    events.forEach((e) => window.addEventListener(e, load, { passive: true }));
    if (document.readyState === 'complete') later();
    else window.addEventListener('load', later, { once: true });
    reduce.addEventListener('change', load);
    return () => {
      cancelled = true;
      unlisten();
      clearTimeout(timer);
      window.removeEventListener('load', later);
      reduce.removeEventListener('change', load);
      stop?.();
    };
  }, []);
  return null;
}
