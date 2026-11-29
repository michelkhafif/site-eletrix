/** App (carga), vaga (cabo), síndicos (linha) e IT-41 (fotos que se abrem). */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { clamp, type Scene } from './types';
import { scrubbed } from './scrub';

const q = (el: Element, s: string) => Array.from(el.querySelectorAll<HTMLElement>(s));

/** Um progresso de 0 a 1 que segue a rolagem com atraso macio e chama `render` a cada quadro em que muda. */
function follow(trigger: ScrollTrigger.Vars, render: (p: number) => void, scrub = 0.8) {
  const state = { p: 0 };
  gsap.to(state, { p: 1, ease: 'none', scrollTrigger: { ...trigger, scrub }, onUpdate: () => render(state.p) });
  render(0);
}

/**
 * Momento de destaque 1: a rolagem "carrega" o app. O iPhone sobe de dentro do capítulo do Hub, um anel de carga
 * enche em volta dele (no celular, uma barra) e os três passos acendem; ao voltar, a carga desce.
 */
export const app: Scene = (el, { wide }) => {
  const section = el.closest('section')!;
  const rise = el.querySelector('.app-rise');
  gsap.fromTo(rise, wide ? { y: 170, scale: 0.84, rotationX: 18, transformPerspective: 1400, transformOrigin: '50% 100%' } : { y: 36, scale: 0.84, rotation: -5, transformOrigin: '50% 80%' },
    { y: 0, scale: 1, rotationX: 0, rotation: 0, ease: 'power1.out', scrollTrigger: { trigger: section, start: 'top 92%', end: wide ? 'top 24%' : 'top 40%', scrub: 0.8 } });

  const meter = el.querySelector<HTMLElement>(wide ? '.charge-ring' : '.charge-bar')!;
  const right = meter.querySelector<HTMLElement>('.ring-half-right > i');
  const left = meter.querySelector<HTMLElement>('.ring-half-left > i');
  const head = meter.querySelector<HTMLElement>('.ring-head');
  const fill = meter.querySelector<HTMLElement>('.bar-fill');
  const value = meter.querySelector<HTMLElement>('[data-value]')!;
  const steps = q(el, '.app-step');
  el.dataset.armed = '';
  let shown = -1;
  follow(
    wide ? { trigger: section, start: 'top 62%', end: 'top 6%' } : { trigger: meter, start: 'top 94%', end: 'top 34%' },
    (p) => {
      if (right) right.style.transform = `rotate(${(Math.min(0.5, p) * 360).toFixed(2)}deg)`;
      if (left) left.style.transform = `rotate(${(Math.max(0, p - 0.5) * 360).toFixed(2)}deg)`;
      if (head) head.style.transform = `rotate(${(p * 360).toFixed(2)}deg)`;
      if (fill) fill.style.transform = `scaleX(${p.toFixed(4)})`;
      const percent = Math.round(p * 100);
      if (percent !== shown) { shown = percent; value.textContent = String(percent); }
      steps.forEach((s, i) => s.toggleAttribute('data-lit', p > [0.04, 0.42, 0.78][i]));
      el.toggleAttribute('data-full', p > 0.995);
    },
  );
  return () => { delete el.dataset.armed; el.removeAttribute('data-full'); value.textContent = '100'; steps.forEach((s) => s.removeAttribute('data-lit')); [right, left, head, fill].forEach((n) => n?.removeAttribute('style')); };
};

/**
 * Vaga: o cabo desce do quadro até a vaga, acende os três passos e, ao encaixar, "liga a garagem" (a foto clareia).
 */
export const cable: Scene = (el, { wide }) => {
  const flow = el.querySelector<HTMLElement>('.vaga-flow')!;
  const fill = flow.querySelector<HTMLElement>('.cable-fill')!;
  const tip = flow.querySelector<HTMLElement>('.cable-tip')!;
  const stops = q(flow, '.vaga-stop');
  const dim = el.querySelector<HTMLElement>('.vaga-dim')!;
  const photo = el.querySelector<HTMLElement>('.vaga-photo')!;
  let marks: number[] = [];
  // onde cada etapa fica ao longo do cabo, medido de novo sempre que os gatilhos são recalculados
  const measure = () => {
    const track = fill.parentElement!.getBoundingClientRect();
    marks = stops.map((s) => { const r = s.getBoundingClientRect(); return clamp((r.top + r.height / 2 - track.top) / track.height); });
  };
  measure();
  ScrollTrigger.addEventListener('refresh', measure);
  flow.dataset.armed = '';
  // lado a lado, a foto acende com o cabo; no celular ela vem antes e acende enquanto passa pela tela
  const light = (p: number) => {
    dim.style.opacity = (0.46 * (1 - p)).toFixed(3);
    photo.style.transform = `scale(${(1.12 - 0.12 * p).toFixed(4)})`;
  };
  if (!wide) follow({ trigger: photo.parentElement!, start: 'top 86%', end: 'center 52%' }, light);
  follow({ trigger: flow, start: 'top 82%', end: 'bottom 84%' }, (p) => {
    fill.style.transform = `scaleY(${p.toFixed(4)})`;
    tip.style.transform = `translateY(${(p * 100).toFixed(2)}%)`;
    tip.style.opacity = p > 0.005 && p < 0.995 ? '1' : '0';
    stops.forEach((s, i) => s.toggleAttribute('data-lit', p >= marks[i] - 0.015 && p > 0.005));
    flow.toggleAttribute('data-full', p > 0.995);
    if (wide) light(p);
  });
  return () => { ScrollTrigger.removeEventListener('refresh', measure); delete flow.dataset.armed; flow.removeAttribute('data-full'); [fill, tip, dim, photo].forEach((n) => n.removeAttribute('style')); };
};

/**
 * Síndicos: a linha cresce com a rolagem (escala, sem redesenhar SVG), com uma centelha na ponta, e cada etapa
 * acende quando a linha chega nela. A suavização faz o desenho seguir o dedo com um atraso macio.
 */
export const journey: Scene = (el, { wide }) => {
  const steps = Array.from(el.children) as HTMLElement[];
  const lines = steps.map((s) => {
    const line = s.querySelector<HTMLElement>('.journey-line');
    return line && { fill: line.querySelector<HTMLElement>('.journey-fill')!, tip: line.querySelector<HTMLElement>('.journey-tip')! };
  });
  el.dataset.armed = '';
  follow(wide ? { trigger: el, start: 'top 86%', end: 'top 48%' } : { trigger: el, start: 'top 76%', end: 'bottom 62%' }, (p) => {
    const at = p * (steps.length - 1);
    steps.forEach((step, i) => {
      step.toggleAttribute('data-lit', p > 0.004 && at >= i - 0.015);
      const line = lines[i];
      if (!line) return;
      const part = clamp(at - i);
      line.fill.style.transform = wide ? `scaleX(${part.toFixed(4)})` : `scaleY(${part.toFixed(4)})`;
      line.tip.style.transform = wide ? `translateX(${(part * 100).toFixed(2)}%)` : `translateY(${(part * 100).toFixed(2)}%)`;
      line.tip.style.opacity = part > 0.01 && part < 0.99 ? '1' : '0';
    });
  });
  requestAnimationFrame(() => { el.dataset.live = ''; });
  return () => { delete el.dataset.armed; delete el.dataset.live; steps.forEach((s) => s.removeAttribute('data-lit')); lines.forEach((l) => { l?.fill.removeAttribute('style'); l?.tip.removeAttribute('style'); }); };
};

/** IT-41: as quatro fotos saem de uma pilha e se espalham lado a lado; no celular, entram em leque pela direita. */
export const it41: Scene = (el, { wide }) => {
  const items = q(el, '.rail-list > li');
  const cards = items.map((li) => li.querySelector<HTMLElement>('.it41-card')!);
  const captions = items.map((li) => li.querySelector('figcaption'));
  if (wide) {
    // distância de cada item até o meio da fileira (os itens não se movem; os cartões dentro deles, sim)
    const toCenter = (i: number) => { const list = items[0].parentElement!; return list.offsetWidth / 2 - (items[i].offsetLeft - items[0].offsetLeft + items[i].offsetWidth / 2); };
    gsap.set(cards, { zIndex: (i: number) => [1, 3, 4, 2][i], position: 'relative' });
    scrubbed({ trigger: el, start: 'top 94%', end: 'top 48%', scrub: 0.8 }, (tl) => tl
      .fromTo(cards, { x: (i) => toCenter(i), y: (i) => [44, 10, 0, 30][i], rotation: (i) => [-11, -3.5, 4, 10.5][i], scale: 0.9 },
        { x: 0, y: 0, rotation: 0, scale: 1, ease: 'power2.inOut', duration: 1, stagger: 0.04 }, 0)
      .fromTo(captions, { opacity: 0, y: 14 }, { opacity: 1, y: 0, ease: 'power1.out', duration: 0.3, stagger: 0.07 }, 0.72));
  } else {
    // a primeira se ergue e as seguintes chegam pela borda direita, uma atrás da outra
    scrubbed({ trigger: el, start: 'top 94%', end: 'top 50%', scrub: 0.6 }, (tl) => tl.fromTo(cards,
      { x: (i) => (i ? 130 + i * 40 : 0), y: (i) => (i ? 40 : 90), rotation: (i) => (i ? 9 : -7), scale: (i) => (i ? 0.94 : 0.86), opacity: 0.35, transformOrigin: '0% 100%' },
      { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1, ease: 'power1.out', duration: 1, stagger: 0.22 }));
  }
};
