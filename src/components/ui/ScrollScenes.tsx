'use client';
import { useEffect } from 'react';

/**
 * Carrega as cenas ligadas à rolagem (GSAP + ScrollTrigger) só quando a pessoa começa a usar a página: rolar,
 * mover o mouse, tocar ou usar o teclado. Quem só olha a primeira tela não baixa nada, e o carregamento fica
 * livre. Com movimento reduzido, nada é baixado: a página fica no estado final. Ver MOTION-SYSTEM.md.
 */
export function ScrollScenes() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const events = ['scroll', 'wheel', 'pointerdown', 'pointermove', 'touchstart', 'keydown'] as const;
    let stop: (() => void) | undefined;
    let started = false;
    let cancelled = false;

    const unlisten = () => events.forEach((e) => window.removeEventListener(e, load));
    function load(e?: Event) {
      // um toque no menu não puxa o motor das cenas: montá-lo agora disputaria os quadros da gaveta
      if ((e?.target as Element | null)?.closest?.('[data-menu-button], .drawer')) return;
      if (started || reduce.matches) return;
      started = true;
      unlisten();
      import('@/lib/scroll/run').then((m) => { if (!cancelled) stop = m.startScenes(); }).catch(() => { started = false; });
    }

    events.forEach((e) => window.addEventListener(e, load, { passive: true }));
    // quem chega no meio da página (endereço com #seção ou volta do navegador) já está rolando
    if (window.scrollY > 0) load();
    reduce.addEventListener('change', load);
    return () => {
      cancelled = true;
      unlisten();
      reduce.removeEventListener('change', load);
      stop?.();
    };
  }, []);
  return null;
}
