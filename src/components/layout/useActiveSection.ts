'use client';
import { useEffect, useState } from 'react';
import { whenIdle } from '@/lib/motion';

/** Seções da home que têm item no menu, da mais específica para a mais ampla. */
const targets = [
  { id: 'portfolio', box: (el: HTMLElement) => el },
  { id: 'estacoes', box: (el: HTMLElement) => el },
  { id: 'painel', box: (el: HTMLElement) => el },
  // o alvo "app" é um ponto no topo da seção: quem conta é a seção inteira
  { id: 'app', box: (el: HTMLElement) => el.closest('section') ?? el },
];

/** Qual dessas seções está sob a linha de leitura (40% da altura da tela). */
export function useActiveSection(pathname: string): string | null {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    if (pathname !== '/') { setActive(null); return; }
    let frame = 0;
    const check = () => {
      frame = 0;
      const line = window.innerHeight * 0.4;
      const hit = targets.find(({ id, box }) => {
        const el = document.getElementById(id);
        if (!el) return false;
        const r = box(el).getBoundingClientRect();
        return r.top <= line && r.bottom > line;
      });
      setActive(hit?.id ?? null);
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(check); };
    // a primeira leitura espera o navegador ficar livre (no topo da página nenhuma seção está acesa)
    const first = whenIdle(queue);
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => { first(); cancelAnimationFrame(frame); window.removeEventListener('scroll', queue); window.removeEventListener('resize', queue); };
  }, [pathname]);
  return active;
}
