'use client';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from '@/components/ui/Icon';
import { CarouselControls, carouselButton } from './CarouselControls';
import { useCarouselClock } from './useCarouselClock';

type Slide = { name: string; label: string; node: ReactNode };
type View = { pos: number; from: number; to: number };

/** Duração de cada passagem (as mesmas do CSS), com uma folga para retirar os cartões que saíram. */
const SETTLE = { auto: 960, manual: 700 };
const mod = (a: number, n: number) => ((a % n) + n) % n;

/**
 * Carrossel de ponta a ponta, em laço infinito, com poucos cartões no HTML: só os que cabem na tela, mais um
 * de folga de cada lado. A cada passo, os cartões que vão aparecer entram antes (com a foto já decodificada),
 * todos andam juntos em uma única transição de transform e os que saíram são retirados no fim.
 * Avança a cada 3 segundos; pausa com o mouse, o foco, a aba escondida, fora da tela ou pelo botão.
 * Também por setas, bolinhas, teclado e arraste.
 */
export function ProjectCarousel({ slides, title, label }: { slides: Slide[]; title: string; label: string }) {
  const n = slides.length;
  // antes de medir a tela, uma janela que serve até 1920 px
  const [view, setView] = useState<View>({ pos: 0, from: -2, to: 5 });
  const [hover, setHover] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [announce, setAnnounce] = useState('');
  const [near, setNear] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  /** cartões que precisam existir à esquerda e à direita do atual, e a largura de um passo */
  const reach = useRef({ left: 2, right: 5, step: 320 });
  const target = useRef<number | null>(null);
  const settle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const start = useRef<{ x: number; y: number; id: number; moved: boolean } | null>(null);
  const viewRef = useRef(view);
  viewRef.current = view;

  const resting = useCallback((pos: number): View => ({ pos, from: pos - reach.current.left, to: pos + reach.current.right }), []);

  /** Anda até a posição pedida: primeiro garante os cartões do caminho, depois move. */
  const moveTo = useCallback((pos: number, mode: 'auto' | 'manual') => {
    const el = track.current;
    if (!el) return;
    clearTimeout(settle.current);
    el.dataset.mode = mode;
    el.dataset.moving = '';
    const now = viewRef.current;
    const { left, right } = reach.current;
    const next = { pos: now.pos, from: Math.min(now.from, Math.min(now.pos, pos) - left), to: Math.max(now.to, Math.max(now.pos, pos) + right) };
    target.current = pos;
    viewRef.current = next;
    setView(next);
    settle.current = setTimeout(() => {
      delete el.dataset.moving;
      setView((v) => resting(v.pos));
    }, SETTLE[mode]);
  }, [resting]);

  // os cartões novos já estão na página, na posição antiga: agora todos partem juntos
  useLayoutEffect(() => {
    if (target.current === null) return;
    const pos = target.current;
    target.current = null;
    void track.current?.offsetWidth;
    setView((v) => ({ ...v, pos }));
  }, [view]);
  useEffect(() => () => clearTimeout(settle.current), []);

  useEffect(() => {
    const box = viewport.current;
    if (!box) return;
    const measure = () => {
      const card = track.current?.firstElementChild as HTMLElement | null;
      if (!card || !card.offsetWidth) return;
      const step = card.offsetWidth + (window.innerWidth >= 1280 ? 20 : window.innerWidth >= 768 ? 16 : 12);
      const lead = Math.max(window.innerWidth < 768 ? 20 : 32, (box.clientWidth - 1240) / 2 + 32);
      reach.current = { step, left: Math.ceil(lead / step) + 1, right: Math.ceil((box.clientWidth - lead) / step) + 1 };
      setView((v) => resting(v.pos));
    };
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    return () => ro.disconnect();
  }, [resting]);

  // as fotos só são pedidas quando o carrossel se aproxima, e decodificadas antes de entrarem em cena
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); setNear(true); } }, { rootMargin: '700px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!near) return;
    track.current?.querySelectorAll<HTMLImageElement>('img:not([data-ready])').forEach((img) => {
      img.dataset.ready = '';
      img.loading = 'eager';
      img.decode().catch(() => {});
    });
  }, [near, view.from, view.to]);

  const current = mod(view.pos, n);
  const say = (pos: number) => { const i = mod(pos, n); setAnnounce(`${slides[i].name}, ${i + 1} de ${n}`); };

  const go = (delta: number, manual = false) => {
    const pos = (target.current ?? viewRef.current.pos) + delta;
    moveTo(pos, manual ? 'manual' : 'auto');
    if (manual) say(pos);
  };
  /** Vai até um prédio pelo caminho mais curto. */
  const select = (i: number) => {
    let delta = i - current;
    if (delta > n / 2) delta -= n;
    if (delta < -n / 2) delta += n;
    if (delta) go(delta, true);
  };

  const clock = useCarouselClock(root, () => go(1), [view.pos], dragging, hover);

  const down = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    start.current = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false };
  };
  const move = (e: React.PointerEvent) => {
    const s = start.current, el = track.current;
    if (!s || !el || s.id !== e.pointerId) return;
    const dx = e.clientX - s.x;
    if (!s.moved) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - s.y)) return;
      s.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      setDragging(true);
      clearTimeout(settle.current);
      el.dataset.mode = 'drag';
      // cartões de sobra dos dois lados enquanto o dedo manda
      setView((v) => ({ ...v, from: v.pos - reach.current.left - reach.current.right, to: v.pos + 2 * reach.current.right }));
    }
    el.style.setProperty('--drag', `${dx}px`);
  };
  const end = (e: React.PointerEvent) => {
    const s = start.current, el = track.current;
    start.current = null;
    if (!s?.moved || !el) return;
    setDragging(false);
    const dx = e.clientX - s.x;
    const cards = Math.abs(dx) < 36 ? 0 : Math.min(reach.current.right, Math.max(1, Math.round(Math.abs(dx) / reach.current.step)));
    const pos = viewRef.current.pos + (dx < 0 ? cards : -cards);
    el.dataset.mode = 'manual';
    void el.offsetWidth;
    el.style.removeProperty('--drag');
    moveTo(pos, 'manual');
    if (cards) say(pos);
  };

  const window_ = Array.from({ length: view.to - view.from + 1 }, (_, i) => view.from + i);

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
      {/* a lista completa, para leitores de tela e buscadores: o trilho abaixo mostra só alguns de cada vez */}
      <ul className="sr-only">{slides.map((s) => <li key={s.name}>{s.label}</li>)}</ul>

      <div className="carousel-stage mt-5">
        <div ref={viewport} className="carousel cursor-grab touch-pan-y select-none overflow-hidden active:cursor-grabbing" tabIndex={0} role="group" aria-label="Use as setas do teclado para ver outros prédios"
          onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1, true); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1, true); } }}
          onPointerDown={down} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onDragStart={(e) => e.preventDefault()}>
          <div ref={track} className="carousel-track" aria-hidden="true">
            {window_.map((p) => (
              <div key={p} className="carousel-slide" data-index={mod(p, n)} data-current={p === view.pos || undefined} style={{ ['--p' as string]: p - view.pos }}>
                {slides[mod(p, n)].node}
              </div>
            ))}
          </div>
        </div>
      </div>

      <CarouselControls className="container-x mt-6" count={n} current={current} names={slides.map((s) => s.name)}
        onPrev={() => go(-1, true)} onNext={() => go(1, true)} onSelect={select} previousLabel="Prédio anterior" nextLabel="Próximo prédio" />
      <p aria-live="polite" className="sr-only">{announce}</p>
    </div>
  );
}
