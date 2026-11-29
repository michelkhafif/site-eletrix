/** Estações: a rede se acende no mapa; os prédios chegam; "Por que a Eletrix" abre como cortina. */
import { gsap } from 'gsap';
import { clamp, span, type Scene } from './types';

const q = <T extends Element = HTMLElement>(el: Element, s: string) => Array.from(el.querySelectorAll(s)) as unknown as T[];

/**
 * Momento de destaque 2: as divisas se desenham, o mapa aparece, linhas de luz saem de São Paulo até cada cidade
 * da rede, os pins caem região por região, os selos acendem e os números contam. Tudo volta ao subir.
 */
export const network: Scene = (el, { wide }) => {
  const figure = el.querySelector<HTMLElement>('.map-figure')!;
  const base = figure.querySelector<HTMLElement>('.map-base')!;
  const chips = q(el, '[data-region]');
  const counts = q(el, '[data-count]').map((node) => ({ node, to: Number(node.dataset.count), shown: -1 }));
  type Line = { node: SVGElement; at: number; last: number; dot: boolean };
  let lines: Line[] = [];
  // o desenho das linhas chega por um pedido à parte (StationsMap): é recolhido quando estiver na página
  const collect = () => {
    if (lines.length) return true;
    const states = q<SVGPathElement>(figure, '.line-state');
    if (!states.length) return false;
    lines = [
      ...states.map((node, i) => ({ node: node as SVGElement, at: 0.02 + (i / states.length) * 0.16, last: -1, dot: false })),
      ...q<SVGElement>(figure, '.line-arc').map((node) => ({ node, at: 0.28 + Number(node.dataset.d) * 0.36, last: -1, dot: false })),
      ...q<SVGElement>(figure, '.line-node').map((node) => ({ node, at: 0.28 + Number(node.dataset.d) * 0.36 + 0.13, last: -1, dot: true })),
    ];
    return true;
  };

  figure.dataset.armed = '';
  let progress = 0;
  const render = (p: number) => {
    progress = p;
    base.style.opacity = (0.08 + 0.92 * span(p, 0.14, 0.46)).toFixed(3);
    if (collect()) {
      for (const l of lines) {
        const part = Number(span(p, l.at, l.at + (l.dot ? 0.05 : 0.16)).toFixed(3));
        if (part === l.last) continue;
        l.last = part;
        if (l.dot) { l.node.style.opacity = String(part); l.node.style.transform = `scale(${(0.2 + 0.8 * part).toFixed(3)})`; }
        else { l.node.style.strokeDashoffset = String(1 - part); l.node.style.opacity = part > 0 ? '1' : '0'; }
      }
    }
    // os pins caem uma vez ao cruzar o ponto; abaixo dele, saem de cena
    if (p > 0.6) figure.dataset.pins = '';
    else if (p < 0.5) delete figure.dataset.pins;
    chips.forEach((c, i) => c.toggleAttribute('data-lit', p > 0.5 + i * 0.09));
  };
  // os números contam enquanto a própria frase sobe pela tela (no celular ela vem antes do mapa)
  const sum = { t: 0 };
  const count = () => {
    for (const c of counts) {
      const v = Math.round(c.to * sum.t);
      if (v !== c.shown) { c.shown = v; c.node.textContent = String(v); }
    }
  };
  gsap.to(sum, { t: 1, ease: 'power2.out', onUpdate: count, scrollTrigger: { trigger: el.querySelector('[data-counting]'), start: 'top 94%', end: 'top 56%', scrub: 0.6 } });
  count();
  const redraw = () => render(progress);
  figure.addEventListener('map:lines', redraw);
  const state = { p: 0 };
  gsap.to(state, {
    p: 1, ease: 'none', onUpdate: () => render(state.p),
    scrollTrigger: { trigger: figure, start: 'top 84%', end: wide ? 'center 46%' : 'center 42%', scrub: 0.8 },
  });
  render(0);
  el.querySelector('[data-chips]')?.setAttribute('data-armed', '');
  return () => {
    figure.removeEventListener('map:lines', redraw);
    delete figure.dataset.armed; delete figure.dataset.pins;
    el.querySelector('[data-chips]')?.removeAttribute('data-armed');
    base.removeAttribute('style'); lines.forEach((l) => l.node.removeAttribute('style'));
    counts.forEach((c) => { c.node.textContent = String(c.to); });
  };
};

/** Prédios: a fileira chega deitada e se levanta, como fachadas sendo erguidas. */
export const buildings: Scene = (el, { wide }) => {
  gsap.fromTo(el.querySelector('.carousel-stage'), { rotationX: wide ? 28 : 20, y: wide ? 90 : 56, scale: wide ? 0.86 : 0.9, opacity: 0.3, transformPerspective: 1100, transformOrigin: '50% 100%' },
    { rotationX: 0, y: 0, scale: 1, opacity: 1, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 94%', end: wide ? 'top 34%' : 'top 46%', scrub: 0.8 } });
};

/** "Por que a Eletrix": a foto se abre como cortina, a menor entra de lado e os três pilares sobem em sequência. */
export const why: Scene = (el, { wide }) => {
  const photo = el.querySelector('.why-photo')!;
  const open = { trigger: photo, start: 'top 88%', end: wide ? 'center 50%' : 'center 56%', scrub: 0.7 };
  gsap.timeline({ defaults: { duration: 1, ease: 'power1.out' }, scrollTrigger: open })
    // parte de mais da metade aberta: uma fresta estreita pareceria foto que não carregou
    .fromTo(photo, { clipPath: 'inset(0% 27% 0% 27% round 24px)' }, { clipPath: 'inset(0% 0% 0% 0% round 24px)' }, 0)
    .fromTo(photo.querySelector('.why-zoom'), { scale: 1.35 }, { scale: 1 }, 0)
    .fromTo(el.querySelector('.why-inset'), { x: wide ? 110 : 70, y: 34, rotation: 9, opacity: 0 }, { x: 0, y: 0, rotation: 0, opacity: 1, duration: 0.6 }, 0.4);
  q(el, '.why-pillar').forEach((pillar) => {
    gsap.timeline({ scrollTrigger: { trigger: pillar, start: 'top 94%', end: 'top 64%', scrub: 0.6 } })
      .fromTo(pillar.querySelector('.why-body'), { y: 40, opacity: clamp(0.3) }, { y: 0, opacity: 1, ease: 'power2.out', duration: 1 }, 0)
      .fromTo(pillar.querySelector('.why-bar'), { scaleY: 0 }, { scaleY: 1, ease: 'none', duration: 1 }, 0);
  });
};
