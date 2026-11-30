'use client';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from '@/components/ui/Icon';
import { CarouselControls, carouselButton } from './CarouselControls';
import { useCarouselClock } from './useCarouselClock';
import { depthAt, FLICK, mod, projectedStop, radiusFor, spring, STIFFNESS, transformOf } from './depth';

type Slide = { name: string; place: string; photo: ReactNode };

/** Escreve um estilo só quando o valor muda: a maioria dos cartões repete o anterior de um quadro para o outro. */
function write(el: HTMLElement, property: 'opacity' | 'zIndex', value: number) {
  const text = String(value);
  if (el.style[property] !== text) el.style[property] = text;
}

/** Depois de mexer no carrossel, a passagem automática espera este tempo para voltar. */
const HOLD = 2500;

/**
 * Carrossel em profundidade, em laço infinito: o prédio do centro fica maior e à frente; os vizinhos encolhem,
 * escurecem e vão para trás conforme se afastam. Tudo sai de um único número, a posição (em cartões, com casas
 * decimais), por isso tamanho e profundidade acompanham o gesto sem saltos.
 *
 * - arraste (dedo ou mouse) e trackpad movem a posição junto com o gesto; ao soltar, uma mola criticamente
 *   amortecida continua com a velocidade do gesto e assenta no cartão mais próximo;
 * - só existem no HTML os cartões à vista e um de folga de cada lado (de 5 a 9, conforme a largura), pintados
 *   direto no estilo, só com transform e opacity;
 * - avança sozinho a cada 3 segundos; pausa durante o gesto e alguns segundos depois, fora da tela, com a aba
 *   escondida, com o foco do teclado ou pelo botão;
 * - com movimento reduzido: não anda sozinho, não tem inércia e a troca é direta.
 */
export function ProjectCarousel({ slides, title, label }: { slides: Slide[]; title: string; label: string }) {
  const n = slides.length;
  /** o cartão mais próximo do centro: só ele passa pelo React; o movimento não */
  const [base, setBase] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [held, setHeld] = useState(false);
  const [announce, setAnnounce] = useState('');
  const [near, setNear] = useState(false);
  /** cartões de cada lado do central: o mínimo até o carrossel se aproximar, depois o que a tela mostra */
  const [radius, setRadius] = useState(2);
  const root = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  const pos = useRef(0);
  const goal = useRef(0);
  const speed = useRef(0);
  const frame = useRef(0);
  const shown = useRef(0);
  /** largura do cartão em px (0 até a primeira medida: aí as posições saem do CSS) */
  const size = useRef(0);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const gesture = useRef<{ id: number; x: number; y: number; from: number; on: boolean; trail: [number, number][] } | null>(null);
  const dragged = useRef(false);

  /** Escreve no estilo de cada cartão o lugar, o tamanho e a luz da posição atual: só o que mudou. */
  const paint = useCallback(() => {
    const cards = track.current?.children;
    if (!cards) return;
    const middle = Math.round(pos.current);
    for (let i = 0; i < cards.length; i++) {
      const card = cards[i] as HTMLElement;
      const p = Number(card.dataset.p);
      const d = depthAt(p - pos.current);
      const [, shade, caption, glow] = card.firstElementChild!.children as unknown as HTMLElement[];
      card.style.transform = transformOf(d, size.current);
      write(card, 'opacity', d.opacity);
      write(card, 'zIndex', d.layer);
      write(shade, 'opacity', d.shade);
      write(caption, 'opacity', d.caption);
      write(glow, 'opacity', d.glow);
      if ((p === middle) !== card.hasAttribute('data-current')) card.toggleAttribute('data-current', p === middle);
    }
    // cruzou a metade do caminho: o React troca os cartões das pontas
    if (middle !== shown.current) { shown.current = middle; setBase(middle); }
  }, []);

  const moving = useCallback((on: boolean) => { track.current?.toggleAttribute('data-moving', on); }, []);

  const stop = useCallback(() => { cancelAnimationFrame(frame.current); frame.current = 0; }, []);

  /** Vai até um cartão, partindo da posição e da velocidade atuais. */
  const glide = useCallback((to: number, stiffness: number, velocity = 0) => {
    stop();
    goal.current = to;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      pos.current = to; speed.current = 0; moving(false); paint();
      return;
    }
    const move = spring(pos.current, to, velocity, stiffness);
    let start = 0;
    moving(true);
    const step = (time: number) => {
      start ||= time;
      const { x, v, done } = move((time - start) / 1000);
      pos.current = x;
      speed.current = v;
      paint();
      if (done) { frame.current = 0; moving(false); }
      else frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }, [moving, paint, stop]);

  const hold = useCallback(() => {
    setHeld(true);
    clearTimeout(holdTimer.current);
    holdTimer.current = setTimeout(() => setHeld(false), HOLD);
  }, []);

  const say = useCallback((p: number) => { const i = mod(p, n); setAnnounce(`${slides[i].name}, ${i + 1} de ${n}`); }, [n, slides]);

  /** Pedido da pessoa (setas, bolinhas, teclado, clique em um vizinho). */
  const go = useCallback((to: number) => { hold(); say(to); glide(to, STIFFNESS.manual, speed.current); }, [glide, hold, say]);
  const stepBy = (delta: number) => go(Math.round(frame.current ? goal.current : pos.current) + delta);
  /** Vai até um prédio pelo caminho mais curto. */
  const select = (i: number) => {
    const from = Math.round(pos.current);
    let delta = i - mod(from, n);
    if (delta > n / 2) delta -= n;
    if (delta < -n / 2) delta += n;
    go(from + delta);
  };

  // os cartões novos são pintados antes de aparecer (no carregamento não há o que fazer: o HTML já sai no lugar)
  useLayoutEffect(() => { if (size.current) paint(); }, [base, radius, paint]);
  // mede o cartão só quando o carrossel se aproxima (e de novo quando a janela muda): nada disso pesa na abertura
  useEffect(() => {
    const el = track.current;
    if (!near || !el) return;
    const ro = new ResizeObserver(() => { size.current = el.offsetHeight; setRadius(radiusFor(el.offsetWidth / 2 / el.offsetHeight)); paint(); });
    ro.observe(el);
    return () => ro.disconnect();
  }, [near, paint]);
  useEffect(() => () => { stop(); clearTimeout(holdTimer.current); }, [stop]);

  // as fotos só são pedidas quando o carrossel se aproxima, e decodificadas antes de chegarem ao centro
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
  }, [near, base, radius]);

  // trackpad (e roda inclinada): o gesto horizontal move o carrossel; o vertical continua rolando a página
  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let from: number | null = null;
    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault(); // também impede o "voltar página" do navegador
      if (!size.current) return;
      if (from === null) { stop(); from = pos.current; }
      pos.current += (e.deltaX * (e.deltaMode === 1 ? 16 : 1)) / (size.current * depthAt(1).x);
      speed.current = 0;
      hold();
      moving(true);
      paint();
      clearTimeout(timer);
      // o gesto parou: assenta no cartão mais próximo, com um empurrão no sentido do movimento
      timer = setTimeout(() => {
        const travelled = pos.current - from!;
        let to = Math.round(pos.current);
        if (to === Math.round(from!) && Math.abs(travelled) > 0.12) to += Math.sign(travelled);
        from = null;
        say(to);
        glide(to, STIFFNESS.manual);
      }, 110);
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => { clearTimeout(timer); el.removeEventListener('wheel', wheel); };
  }, [glide, hold, moving, paint, say, stop]);

  const clock = useCarouselClock(root, () => glide(Math.round(pos.current) + 1, STIFFNESS.auto), [base], dragging || held);

  const down = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragged.current = false;
    // segurar para o carrossel onde ele está
    if (frame.current) { stop(); hold(); }
    gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY, from: pos.current, on: false, trail: [[e.timeStamp, e.clientX]] };
  };
  const move = (e: React.PointerEvent) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId || !size.current) return;
    const dx = e.clientX - g.x;
    if (!g.on) {
      // só vira arraste se o gesto for claramente horizontal; o vertical é da página
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(e.clientY - g.y)) return;
      g.on = true;
      dragged.current = true;
      stop();
      g.x += Math.sign(dx) * 6; // desconta só a folga que separa o toque do arraste, sem salto
      g.from = pos.current;
      e.currentTarget.setPointerCapture(e.pointerId);
      setDragging(true);
      moving(true);
      clearTimeout(holdTimer.current);
    }
    g.trail.push([e.timeStamp, e.clientX]);
    while (g.trail.length > 2 && e.timeStamp - g.trail[0][0] > 100) g.trail.shift();
    pos.current = g.from - (e.clientX - g.x) / (size.current * depthAt(1).x);
    // a pintura segue o ritmo da tela, não o dos eventos
    if (!frame.current) frame.current = requestAnimationFrame(() => { frame.current = 0; paint(); });
  };
  const end = (e: React.PointerEvent) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    gesture.current = null;
    if (!g.on) {
      // parou um movimento no meio (toque sem arraste, ou o gesto era da página): assenta
      if (!frame.current && Math.abs(pos.current - Math.round(pos.current)) > 0.001) glide(Math.round(pos.current), STIFFNESS.manual);
      return;
    }
    stop();
    setDragging(false);
    const [t0, x0] = g.trail[0];
    const [t1, x1] = g.trail[g.trail.length - 1];
    // velocidade nos últimos 100 ms, em cartões por segundo; dedo parado antes de soltar não dá impulso
    const raw = e.timeStamp - t1 > 90 || t1 === t0 ? 0 : -((x1 - x0) / (t1 - t0)) * 1000 / (size.current * depthAt(1).x);
    const velocity = Math.max(-FLICK, Math.min(FLICK, raw));
    const to = projectedStop(pos.current, g.from, velocity);
    hold();
    say(to);
    glide(to, STIFFNESS.fling, velocity);
  };
  /** Clique (sem arraste) em um vizinho: ele vem para o centro. */
  const click = (e: React.MouseEvent) => {
    if (dragged.current) return;
    const card = (e.target as Element).closest<HTMLElement>('[data-p]');
    if (card && Number(card.dataset.p) !== Math.round(pos.current)) go(Number(card.dataset.p));
  };

  const current = mod(base, n);
  const cards = Array.from({ length: radius * 2 + 1 }, (_, i) => base - radius + i);

  return (
    <div ref={root} role="region" aria-roledescription="carrossel" aria-label={label} {...clock.focusProps}>
      <div className="container-x flex items-center justify-between gap-4">
        <h3 className="font-display text-[1.35rem] font-bold text-white md:text-2xl">{title}</h3>
        {!clock.reduced && (
          <button type="button" data-playpause className={carouselButton} onClick={clock.toggle} aria-label={clock.paused ? 'Retomar a passagem automática' : 'Pausar a passagem automática'}>
            <Icon name={clock.paused ? 'play' : 'pause'} size={16} />
          </button>
        )}
      </div>
      {/* a lista completa, para leitores de tela e buscadores: o trilho abaixo mostra só alguns de cada vez */}
      <ul className="sr-only">{slides.map((s) => <li key={s.name}>{s.name}, {s.place}</li>)}</ul>

      <div className="carousel-stage mt-3 md:mt-4">
        <div ref={viewport} className="carousel cursor-grab touch-pan-y select-none active:cursor-grabbing" tabIndex={0} role="group" aria-label="Use as setas do teclado para ver outros prédios"
          onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); stepBy(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); stepBy(-1); } }}
          onPointerDown={down} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onClick={click} onDragStart={(e) => e.preventDefault()}>
          <div ref={track} className="carousel-track" aria-hidden="true">
            {cards.map((p) => {
              const s = slides[mod(p, n)];
              // no HTML pronto (e antes da primeira medida) o lugar já sai certo, calculado em CSS
              const d = depthAt(p - base);
              return (
                <div key={p} className="carousel-slide" data-p={p} data-index={mod(p, n)} data-current={p === base || undefined}
                  style={{ transform: transformOf(d, 0), opacity: d.opacity, zIndex: d.layer }}>
                  <article className="relative h-full w-full overflow-hidden rounded-3xl bg-ink-800 ring-1 ring-white/10">
                    <div className="depth-photo absolute inset-0">{s.photo}<div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/10 to-transparent" /></div>
                    <span className="depth-shade" style={{ opacity: d.shade }} />
                    <h4 className="absolute inset-x-0 bottom-0 p-4 font-display text-[1.15rem] font-bold leading-tight text-white md:p-6 md:text-[1.35rem]" style={{ opacity: d.caption }}>
                      {s.name}<span className="mt-1 block font-sans text-sm font-normal text-white/85">{s.place}</span>
                    </h4>
                    <span className="depth-glow" style={{ opacity: d.glow }} />
                  </article>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <CarouselControls swipeOnly className="container-x mt-2 min-h-11 md:mt-5" count={n} current={current} names={slides.map((s) => s.name)}
        onPrev={() => stepBy(-1)} onNext={() => stepBy(1)} onSelect={select} previousLabel="Prédio anterior" nextLabel="Próximo prédio" />
      <p aria-live="polite" className="sr-only">{announce}</p>
    </div>
  );
}
