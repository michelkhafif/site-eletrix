'use client';
import { useEffect, useRef, useState, type RefObject } from 'react';

export const INTERVAL = 3000;

/**
 * Relógio dos carrosséis: avança a cada 3 segundos e pausa quando o carrossel sai da tela, quando a aba
 * é escondida, durante o arraste, com o foco do teclado dentro dele, no botão de pausa e, se pedido,
 * com o mouse em cima. Com movimento reduzido, nunca avança sozinho.
 */
export function useCarouselClock(root: RefObject<HTMLElement | null>, advance: () => void, deps: unknown[], dragging: boolean, hovering = false) {
  const [paused, setPaused] = useState(false);
  const [focus, setFocus] = useState(false);
  const [visible, setVisible] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [reduced, setReduced] = useState(true);
  const next = useRef(advance);
  next.current = advance;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const motion = () => setReduced(mq.matches);
    motion();
    mq.addEventListener('change', motion);
    const tab = () => setTabVisible(document.visibilityState === 'visible');
    tab();
    document.addEventListener('visibilitychange', tab);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    if (root.current) io.observe(root.current);
    return () => { mq.removeEventListener('change', motion); document.removeEventListener('visibilitychange', tab); io.disconnect(); };
  }, [root]);

  const playing = !reduced && !paused && !focus && !hovering && !dragging && visible && tabVisible;
  useEffect(() => {
    if (!playing) return;
    // reinicia a contagem a cada troca (inclusive manual)
    const t = setTimeout(() => next.current(), INTERVAL);
    return () => clearTimeout(t);
  }, [playing, ...deps]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    paused,
    reduced,
    toggle: () => { setPaused((v) => !v); setFocus(false); },
    focusProps: {
      // só o foco que veio do teclado pausa: tocar em um botão não deve travar o carrossel
      onFocus: (e: React.FocusEvent) => {
        const el = e.target as HTMLElement;
        if (!el.hasAttribute('data-playpause') && el.matches(':focus-visible')) setFocus(true);
      },
      onBlur: (e: React.FocusEvent) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocus(false); },
    },
  };
}
