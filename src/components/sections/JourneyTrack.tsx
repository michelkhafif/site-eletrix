'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import { whenIdle } from '@/lib/motion';

/**
 * Linha do processo do síndico: desenha-se conforme a rolagem e acende cada etapa quando chega nela.
 * Sem JavaScript ou com movimento reduzido, a linha já vem desenhada e as etapas acesas.
 * Mexe só em stroke-dashoffset (nos traços) e em um atributo por etapa.
 */
export function JourneyTrack({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const list = ref.current;
    if (!list || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    return whenIdle(() => {
    // se a seção já passou ou está na tela ao carregar, não apaga nada
    if (list.getBoundingClientRect().top < window.innerHeight * 0.8) return;
    const steps = Array.from(list.children) as HTMLElement[];
    const lines = steps.map((s) => Array.from(s.querySelectorAll<SVGPathElement>('.journey-line path')));
    const wide = window.matchMedia('(min-width: 1024px)');
    list.dataset.armed = '';
    let frame = 0;
    const draw = () => {
      frame = 0;
      const r = list.getBoundingClientRect();
      const h = window.innerHeight;
      // deitada, a linha avança enquanto a lista sobe de 92% a 58% da tela; em pé, acompanha a própria altura
      const p = wide.matches ? (h * 0.92 - r.top) / (h * 0.34) : (h * 0.75 - r.top) / Math.max(1, r.height - 60);
      const at = Math.min(1, Math.max(0, p)) * (steps.length - 1);
      steps.forEach((step, i) => {
        step.toggleAttribute('data-lit', p > 0 && at >= i - 0.02);
        const part = Math.min(1, Math.max(0, at - i));
        for (const path of lines[i]) path.style.strokeDashoffset = String(1 - part);
      });
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(draw); };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { window.addEventListener('scroll', queue, { passive: true }); queue(); }
      else window.removeEventListener('scroll', queue);
    });
    draw();
    const live = requestAnimationFrame(() => { list.dataset.live = ''; });
    io.observe(list);
    window.addEventListener('resize', queue);
    return () => { io.disconnect(); cancelAnimationFrame(frame); cancelAnimationFrame(live); window.removeEventListener('scroll', queue); window.removeEventListener('resize', queue); delete list.dataset.armed; delete list.dataset.live; };
    });
  }, []);
  return <ol ref={ref} className={`journey ${className}`}>{children}</ol>;
}
