'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { PhoneMockup } from '@/components/ui/PhoneMockup';
import { Picture } from '@/components/ui/Picture';
import { withBase } from '@/config/site';
import { CarouselControls, carouselButton } from './CarouselControls';
import { useCarouselClock } from './useCarouselClock';
import { whenIdle } from '@/lib/motion';

/** O mapa é sempre o primeiro. */
const screens = [
  { image: 'app-mapa', name: 'Mapa de estações', alt: 'Tela do mapa de estações do app Eletrix' },
  { image: 'app-recarga', name: 'Acompanhamento da recarga', alt: 'Tela de acompanhamento da recarga no app Eletrix, com potência, tempo, energia e valor' },
  { image: 'app-bloqueio', name: 'Recarga na tela de bloqueio', alt: 'Tela de bloqueio do iPhone com a recarga Eletrix em andamento' },
  { image: 'app-estacoes', name: 'Lista de estações', alt: 'Tela da lista de estações do app Eletrix, com a disponibilidade de cada uma' },
  { image: 'app-carteira', name: 'Carteira', alt: 'Tela da carteira do app Eletrix, com saldo e movimentações' },
  { image: 'app-perfil', name: 'Perfil', alt: 'Tela de perfil do app Eletrix' },
];
const N = screens.length;
/** Posição de cada tela em relação à da frente: frente, direita, atrás (três) e esquerda. */
const places = ['front', 'right', 'back-right', 'back', 'back-left', 'left'];

/**
 * "Palco em arco": uma tela na frente, dentro do iPhone, e uma de cada lado, mais atrás e fora de foco.
 * A cada 3 segundos a da direita avança, a da frente recua para a esquerda e a próxima surge por trás.
 * Anda só com transform e opacity; o desfoque é uma cópia minúscula da própria tela que aparece por cima.
 * Também por setas, bolinhas, teclado, toque e arraste. Pausa fora da tela, com a aba escondida,
 * durante o arraste, com o foco do teclado ou pelo botão.
 */
export function AppCarousel() {
  const [current, setCurrent] = useState(0);
  const [announce, setAnnounce] = useState('');
  const [dragging, setDragging] = useState(false);
  // as telas de trás só são pedidas depois que a primeira chega
  const [more, setMore] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number; id: number; moved: boolean; dx: number } | null>(null);

  const go = useCallback((to: number, manual = false) => {
    const next = ((to % N) + N) % N;
    setCurrent(next);
    setMore(true);
    if (manual) setAnnounce(`${screens[next].name}, tela ${next + 1} de ${N}`);
  }, []);

  const clock = useCarouselClock(stage, () => go(current + 1), [current], dragging);

  // as telas começam recolhidas atrás da primeira e se abrem quando o palco aparece
  useEffect(() => whenIdle(() => {
    const el = stage.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const below = el.getBoundingClientRect().top > window.innerHeight;
    if (!reduced && below) el.dataset.closed = '';
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      const first = el.querySelector<HTMLImageElement>('img');
      if (!first || first.complete) setMore(true);
      else { first.addEventListener('load', () => setMore(true), { once: true }); setTimeout(() => setMore(true), 1500); }
    }, { rootMargin: '600px 0px' });
    const open = new IntersectionObserver(([e]) => { if (e.isIntersecting) { delete el.dataset.closed; open.disconnect(); } }, { threshold: 0.3 });
    near.observe(el);
    open.observe(el);
    return () => { near.disconnect(); open.disconnect(); };
  }), []);

  const down = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    start.current = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false, dx: 0 };
  };
  const move = (e: React.PointerEvent) => {
    const s = start.current, el = stage.current;
    if (!s || !el || s.id !== e.pointerId) return;
    const dx = e.clientX - s.x;
    if (!s.moved) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - s.y)) return;
      s.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      setDragging(true);
    }
    s.dx = dx;
    // a tela da frente acompanha o dedo, com resistência
    el.style.setProperty('--drag', `${Math.max(-90, Math.min(90, dx * 0.55))}px`);
  };
  const end = (e: React.PointerEvent) => {
    const s = start.current, el = stage.current;
    start.current = null;
    if (!s || !el) return;
    el.style.removeProperty('--drag');
    if (s.moved) {
      setDragging(false);
      if (Math.abs(s.dx) > 40) go(current + (s.dx < 0 ? 1 : -1), true);
    } else if (e.type === 'pointerup') {
      // toque em uma tela lateral traz ela para a frente
      const slide = (e.target as Element).closest<HTMLElement>('[data-index]');
      if (slide && Number(slide.dataset.index) !== current) go(Number(slide.dataset.index), true);
    }
  };

  return (
    <div role="region" aria-roledescription="carrossel" aria-label="Telas do app Eletrix" {...clock.focusProps} className="contents">
      {/* célula do aparelho: o anel de carga fica atrás; a cena de rolagem ergue o iPhone e o mouse o inclina */}
      <div className="app-cell">
      <div aria-hidden="true" className="charge-ring">
        <span className="ring-track" />
        {/* o arco é feito de duas metades que giram: só transform, sem redesenhar a cada quadro */}
        <span className="ring-half ring-half-right"><i /></span>
        <span className="ring-half ring-half-left"><i /></span>
        <span className="ring-head"><i /></span>
        <span className="ring-label"><Icon name="zap" size={17} /><b className="tnum"><span data-value>100</span>%</b></span>
      </div>
      <div className="app-rise"><div data-tilt="7">
      <div ref={stage} className="app-stage" tabIndex={0} aria-label="Telas do app. Use as setas do teclado para trocar."
        onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(current + 1, true); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(current - 1, true); } }}
        onPointerDown={down} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onDragStart={(e) => e.preventDefault()}>
        {screens.map((s, i) => {
          const place = places[(i - current + N) % N];
          return (
            <div key={s.image} className="app-slide" data-index={i} data-place={place} role="group" aria-roledescription="slide" aria-label={`${i + 1} de ${N}: ${s.name}`} aria-hidden={place !== 'front' || undefined}>
              <PhoneMockup className="app-phone">
                {(i === 0 || more) && (
                  <>
                    <Picture name={s.image} alt={s.alt} fill sizes="290px" position="50% 0%" />
                    {/* versão fora de foco e escurecida, para as telas de trás */}
                    <img src={withBase(`/images/${s.image}-suave.webp`)} alt="" aria-hidden="true" loading="lazy" decoding="async" className="app-soft" />
                  </>
                )}
              </PhoneMockup>
            </div>
          );
        })}
      </div>
      </div></div>
      </div>
      <CarouselControls className="app-controls" count={N} current={current} names={screens.map((s) => s.name)}
        onPrev={() => go(current - 1, true)} onNext={() => go(current + 1, true)} onSelect={(i) => go(i, true)}
        previousLabel="Tela anterior" nextLabel="Próxima tela">
        {!clock.reduced && (
          <button type="button" data-playpause className={carouselButton} onClick={clock.toggle} aria-label={clock.paused ? 'Retomar a troca automática de telas' : 'Pausar a troca automática de telas'}>
            <Icon name={clock.paused ? 'play' : 'pause'} size={16} />
          </button>
        )}
      </CarouselControls>
      <p aria-live="polite" className="sr-only">{announce}</p>
    </div>
  );
}
