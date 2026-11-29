'use client';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from '@/components/ui/Icon';
import { CarouselControls, carouselButton } from './CarouselControls';
import { useCarouselClock } from './useCarouselClock';

type Slide = { name: string; node: ReactNode };

/** Passagem automática: entra e sai devagar. Manual: responde na hora e assenta suave. */
const AUTO = 'transform 900ms cubic-bezier(0.65, 0, 0.35, 1)';
const MANUAL = 'transform 640ms cubic-bezier(0.32, 0.72, 0, 1)';

/**
 * Carrossel de ponta a ponta, em laço infinito: a lista é desenhada três vezes e, antes de cada passo,
 * a posição volta sem animação para a cópia do meio (idêntica na tela). O movimento é uma única transição
 * de transform aplicada direto no trilho, sem redesenhar os cartões, e as fotos são decodificadas antes de
 * precisarem aparecer. Avança a cada 3 segundos; pausa com o mouse, o foco, a aba escondida, fora da tela
 * ou pelo botão. Também por setas, bolinhas, teclado e arraste.
 */
export function ProjectCarousel({ slides, title, label }: { slides: Slide[]; title: string; label: string }) {
  const n = slides.length;
  const [current, setCurrent] = useState(0);
  const [hover, setHover] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [announce, setAnnounce] = useState('');
  // o HTML sai com uma cópia só (página mais leve); as de apoio entram depois de carregar
  const [looped, setLooped] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  /** posição lógica no trilho de três cópias */
  const pos = useRef(n);
  const metrics = useRef({ step: 320, lead: 20 });
  const start = useRef<{ x: number; y: number; id: number; moved: boolean; origin: number } | null>(null);

  const x = (p: number) => metrics.current.lead - (looped ? p : p - n) * metrics.current.step;

  const place = useCallback((value: number, transition: string) => {
    const el = track.current;
    if (!el) return;
    el.style.transition = transition;
    el.style.transform = `translate3d(${value}px,0,0)`;
  }, []);

  /** Onde o trilho está agora na tela, inclusive no meio de uma transição. */
  const now = () => (track.current ? new DOMMatrixReadOnly(getComputedStyle(track.current).transform).m41 : 0);

  const measure = useCallback(() => {
    const el = track.current, box = viewport.current;
    const card = el?.children[0] as HTMLElement | undefined;
    if (!el || !box || !card) return;
    const gap = parseFloat(getComputedStyle(el).columnGap || '0');
    const width = box.clientWidth;
    const edge = window.innerWidth < 768 ? 20 : 32;
    // largura com casas decimais: o arredondamento se acumularia a cada posição
    metrics.current = { step: card.getBoundingClientRect().width + gap, lead: Math.max(edge, (width - 1240) / 2 + 32) };
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); setLooped(true); } }, { rootMargin: '1200px 0px' });
    near.observe(el);
    return () => near.disconnect();
  }, []);
  useLayoutEffect(() => {
    // até o carrossel se aproximar, quem posiciona é o CSS: nada de medir o layout durante o carregamento
    if (!looped) return;
    const sync = () => { measure(); place(x(pos.current), 'none'); };
    sync();
    const ro = new ResizeObserver(sync);
    if (viewport.current) ro.observe(viewport.current);
    return () => ro.disconnect();
  }, [looped, measure, place]); // eslint-disable-line react-hooks/exhaustive-deps

  // fotos prontas antes de entrarem em cena: pedidas e decodificadas quando o carrossel se aproxima
  useEffect(() => {
    const el = root.current;
    if (!el || !looped) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      el.querySelectorAll<HTMLImageElement>('img').forEach((img) => { img.loading = 'eager'; img.decode().catch(() => {}); });
    }, { rootMargin: '700px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [looped]);

  const go = useCallback((delta: number, manual = false) => {
    const span = 3 * n;
    let from = pos.current;
    const target = from + delta;
    // perto das pontas do trilho, volta (sem animação) para a cópia do meio, que é idêntica na tela
    if (target < n || target >= 2 * n) {
      const shift = target < n ? n : -n;
      if (from + shift >= 0 && from + shift < span) {
        const offset = now() - x(from);
        from += shift;
        place(x(from) + offset, 'none');
        track.current?.getBoundingClientRect();
      }
    }
    pos.current = Math.max(0, Math.min(span - 1, from + delta));
    place(x(pos.current), manual ? MANUAL : AUTO);
    const real = ((pos.current % n) + n) % n;
    setCurrent(real);
    if (manual) setAnnounce(`${slides[real].name}, ${real + 1} de ${n}`);
  }, [n, slides, place, looped]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Vai até um prédio pelo caminho mais curto. */
  const select = (i: number) => {
    let delta = i - current;
    if (delta > n / 2) delta -= n;
    if (delta < -n / 2) delta += n;
    if (delta) go(delta, true);
  };

  const clock = useCarouselClock(root, () => go(1), [current], dragging, hover);

  const down = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    start.current = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false, origin: 0 };
  };
  const move = (e: React.PointerEvent) => {
    const s = start.current;
    if (!s || s.id !== e.pointerId) return;
    const dx = e.clientX - s.x;
    if (!s.moved) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - s.y)) return;
      s.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      setDragging(true);
      go(0, true); // garante que há cartões dos dois lados
      s.origin = x(pos.current);
    }
    place(s.origin + dx, 'none');
  };
  const end = (e: React.PointerEvent) => {
    const s = start.current;
    start.current = null;
    if (!s?.moved) return;
    setDragging(false);
    const dx = e.clientX - s.x;
    const cards = Math.abs(dx) < 36 ? 0 : Math.max(1, Math.round(Math.abs(dx) / metrics.current.step));
    const delta = dx < 0 ? cards : -cards;
    pos.current += delta;
    place(x(pos.current), MANUAL);
    const real = ((pos.current % n) + n) % n;
    setCurrent(real);
    if (delta) setAnnounce(`${slides[real].name}, ${real + 1} de ${n}`);
  };

  return (
    <div ref={root} role="region" aria-roledescription="carrossel" aria-label={label} {...clock.focusProps}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(true)} onPointerLeave={(e) => e.pointerType === 'mouse' && setHover(false)}>
      <div className="container-x flex items-center justify-between gap-4">
        <h3 className="font-display text-[1.35rem] font-bold text-white md:text-2xl">{title}</h3>
        {!clock.reduced && (
          <button type="button" data-playpause className={carouselButton} onClick={clock.toggle} aria-label={clock.paused ? 'Retomar a passagem automática' : 'Pausar a passagem automática'}>
            <Icon name={clock.paused ? 'play' : 'pause'} size={16} />
          </button>
        )}
      </div>

      <div ref={viewport} className="carousel mt-5 cursor-grab touch-pan-y select-none overflow-hidden active:cursor-grabbing" tabIndex={0} aria-label="Use as setas do teclado para ver outros prédios"
        onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1, true); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1, true); } }}
        onPointerDown={down} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onDragStart={(e) => e.preventDefault()}>
        <div ref={track} className="carousel-track">
          {(looped ? [0, 1, 2] : [1]).flatMap((copy) => slides.map((s, i) => (
            <div key={`${copy}-${i}`} className="carousel-slide" role="group" aria-roledescription="slide" aria-label={`${i + 1} de ${n}`} aria-hidden={copy === 1 ? undefined : true} data-copy={copy}>
              {s.node}
            </div>
          )))}
        </div>
      </div>

      <CarouselControls className="container-x mt-6" count={n} current={current} names={slides.map((s) => s.name)}
        onPrev={() => go(-1, true)} onNext={() => go(1, true)} onSelect={select} previousLabel="Prédio anterior" nextLabel="Próximo prédio" />
      <p aria-live="polite" className="sr-only">{announce}</p>
    </div>
  );
}
