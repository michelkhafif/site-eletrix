/** Hero, "Qual é o seu caso?" e Eletrix Hub. */
import { gsap } from 'gsap';
import { cssScroll, type Scene } from './types';

const q = <T extends Element = HTMLElement>(el: Element, s: string) => Array.from(el.querySelectorAll<T & Element>(s));

/** Ao descer, a câmera se aproxima do carro e a foto escurece; no computador o texto sai um pouco mais depressa. */
export const hero: Scene = (el, { wide }) => {
  if (cssScroll()) return; // o CSS faz o mesmo, ligado à rolagem (globals.css)
  const zoom = el.querySelector('.hero-zoom');
  const tl = gsap.timeline({ defaults: { ease: 'none', duration: 1 }, scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: 0.5 } });
  tl.to(zoom, { scale: 1.08 }, 0).to(el.querySelector('.hero-dim'), { opacity: 0.62 }, 0);
  // no celular o texto não se mexe: parallax em texto treme sob o dedo
  if (wide) tl.to(zoom, { yPercent: 5 }, 0).to(el.querySelector('.hero-lift'), { y: -96 }, 0).to(el.querySelector('.hero-lift'), { opacity: 0.45, duration: 0.5 }, 0.5);
};

/** Três cartões chegam de alturas diferentes e se alinham; cada foto desliza dentro da moldura. */
export const cases: Scene = (el, { wide }) => {
  const cards = q(el, '[data-card]');
  if (wide) {
    gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 94%', end: 'top 38%', scrub: 0.8 } })
      .fromTo(cards, { y: (i) => 90 + i * 110, rotation: (i) => (i - 1) * 3.2, transformOrigin: '50% 100%' }, { y: 0, rotation: 0, ease: 'power2.out', duration: 1 }, 0)
      .fromTo(cards, { opacity: 0.25 }, { opacity: 1, ease: 'none', duration: 0.45, stagger: 0.1 }, 0);
  } else {
    cards.forEach((card, i) => {
      // o gatilho é o item da grade (parado); quem se move é o cartão dentro dele
      gsap.fromTo(card, { x: i % 2 ? -34 : 34, y: 48, scale: 0.93, rotation: i % 2 ? -2 : 2, opacity: 0.35 },
        { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, ease: 'power2.out', scrollTrigger: { trigger: card.parentElement, start: 'top 96%', end: 'top 56%', scrub: 0.5 } });
    });
  }
  if (!cssScroll()) cards.forEach((card) => {
    gsap.fromTo(card.querySelector('.case-parallax'), { yPercent: -5, scale: 1.12 },
      { yPercent: 5, scale: 1.12, ease: 'none', scrollTrigger: { trigger: card.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.3 } });
  });
};

/**
 * Hub: um traço de luz (parente da cobrinha do hero) contorna a foto dos orelhões, que desliza na moldura;
 * os seis diferenciais acendem um a um, como circuitos recebendo energia.
 */
export const hub: Scene = (el, { wide }) => {
  const box = el.querySelector<HTMLElement>('.hub-photo')!;
  const trace = { trigger: box, start: 'top 84%', end: wide ? 'center 42%' : 'center 46%', scrub: 0.8 };
  const full = (on: boolean) => box.toggleAttribute('data-full', on);
  gsap.timeline({ defaults: { ease: 'none', duration: 1 }, scrollTrigger: { ...trace, onUpdate: (s) => full(s.progress > 0.985) } })
    .fromTo(q(box, '.hub-line'), { strokeDashoffset: 1 }, { strokeDashoffset: 0 }, 0)
    .fromTo(q(box, '.hub-head'), { strokeDashoffset: 0.07 }, { strokeDashoffset: -0.93 }, 0);
  if (!cssScroll()) gsap.fromTo(box.querySelector('.hub-parallax'), { yPercent: -6, scale: 1.14 },
    { yPercent: 6, scale: 1.14, ease: 'none', scrollTrigger: { trigger: box, start: 'top bottom', end: 'bottom top', scrub: 0.3 } });

  const list = el.querySelector('.hub-points')!;
  const points = q(list, '.hub-point');
  const tl = gsap.timeline({ scrollTrigger: { trigger: list, start: 'top 92%', end: wide ? 'bottom 72%' : 'bottom 74%', scrub: 0.6 } });
  points.forEach((p, i) => {
    tl.fromTo(p, { opacity: 0.42, x: -16 }, { opacity: 1, x: 0, ease: 'power2.out', duration: 0.5 }, i * 0.3)
      .fromTo(p.querySelector('.hub-glow'), { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, ease: 'back.out(2.2)', duration: 0.45 }, i * 0.3 + 0.1);
  });
};
