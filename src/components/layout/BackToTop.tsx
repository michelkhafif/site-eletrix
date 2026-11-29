'use client';
import { useEffect, useState } from 'react';
import { Icon } from '@/components/ui/Icon';

/**
 * Voltar ao topo, discreto: só em páginas longas, depois de duas telas e quando a pessoa começa a subir
 * (o sinal de que quer voltar). Fica à esquerda, longe do botão do WhatsApp.
 */
export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const on = () => {
      const y = window.scrollY, delta = y - last;
      if (Math.abs(delta) < 8) return;
      last = y;
      setShow(delta < 0 && y > window.innerHeight * 2);
    };
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  const go = () => {
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
    document.getElementById('conteudo')?.focus({ preventScroll: true });
    setShow(false);
  };

  return (
    <button type="button" onClick={go} aria-label="Voltar ao topo da página" data-show={show || undefined} className="to-top">
      <Icon name="arrowRight" size={20} strokeWidth={2} className="-rotate-90" />
    </button>
  );
}
