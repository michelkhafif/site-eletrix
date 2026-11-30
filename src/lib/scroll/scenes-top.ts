/** Hero, "Qual é o seu caso?" e Eletrix Hub. */
import { gsap } from 'gsap';
import { cssScroll, type Scene } from './types';
import { scrubbed } from './scrub';

const q = <T extends Element = HTMLElement>(el: Element, s: string) => Array.from(el.querySelectorAll<T & Element>(s));

/** Ao descer, a câmera se aproxima do carro e a foto escurece; no computador o texto sai um pouco mais depressa. */
export const hero: Scene = (el, { wide }) => {
  if (cssScroll()) return; // o CSS faz o mesmo, ligado à rolagem (globals.css)
  const zoom = el.querySelector('.hero-zoom');
  const tl = gsap.timeline({ defaults: { ease: 'none', duration: 1 }, scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: 0.5 } });
  tl.to(zoom, { scale: 1.08 }, 0).to(el.querySelector('.hero-dim'), { opacity: 0.62 }, 0);
  // no celular o texto não se mexe: parallax em texto treme sob o dedo
  if (wide) tl.to(zoom, { y: 40 }, 0).to(el.querySelector('.hero-lift'), { y: -96 }, 0);
};

/** Três cartões chegam de alturas diferentes e se alinham; cada foto desliza dentro da moldura. */
export const cases: Scene = (el, { wide }) => {
  const cards = q(el, '[data-card]');
  if (wide) {
    scrubbed({ trigger: el, start: 'top 94%', end: 'top 38%', scrub: 0.8 }, (tl) => tl
      .fromTo(cards, { y: (i) => 90 + i * 110, rotation: (i) => (i - 1) * 3.2, scale: 0.94, transformOrigin: '50% 100%' }, { y: 0, rotation: 0, scale: 1, ease: 'power2.out', duration: 1, stagger: 0.06 }, 0));
  } else {
    cards.forEach((card, i) => {
      // o gatilho é o item da grade (parado); quem se move é o cartão dentro dele
      gsap.fromTo(card, { x: i % 2 ? -44 : 44, y: 56, scale: 0.9, rotation: i % 2 ? -3 : 3 },
        { x: 0, y: 0, scale: 1, rotation: 0, ease: 'power2.out', scrollTrigger: { trigger: card.parentElement, start: 'top 96%', end: 'top 56%', scrub: 0.5 } });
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
  // termina com a foto já bem à vista: é nessa posição que quem chega pelo menu "Eletrix Hub" a encontra
  const trace = { trigger: box, start: 'top 90%', end: wide ? 'top 24%' : 'top 28%', scrub: 0.6 };
  const heads = q(box, '.hub-head');
  // autoRound: false — sem isso o GSAP arredonda o deslocamento (que vai de 1 a 0) para inteiros e o traço salta
  scrubbed(trace, (tl) => tl
    .fromTo(box.querySelector('.hub-arrive'), { y: wide ? 84 : 48, scale: 0.93 }, { y: 0, scale: 1, ease: 'power2.out', duration: 0.7 }, 0)
    .fromTo(q(box, '.hub-line'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, autoRound: false, duration: 1 }, 0)
    .fromTo(heads, { strokeDashoffset: 0.07 }, { strokeDashoffset: -0.93, autoRound: false, duration: 1 }, 0)
    .fromTo(heads, { opacity: 0 }, { opacity: 1, duration: 0.05 }, 0)
    // a volta se completa: a ponta apaga e o contorno inteiro acende
    .to(heads, { opacity: 0, duration: 0.1 }, 0.9)
    .fromTo(box.querySelector('.hub-halo'), { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.8), { ease: 'none' });
  if (!cssScroll()) gsap.fromTo(box.querySelector('.hub-parallax'), { yPercent: -6, scale: 1.14 },
    { yPercent: 6, scale: 1.14, ease: 'none', scrollTrigger: { trigger: box, start: 'top bottom', end: 'bottom top', scrub: 0.3 } });

  const list = el.querySelector('.hub-points')!;
  const points = q(list, '.hub-point');
  scrubbed({ trigger: list, start: 'top 92%', end: wide ? 'bottom 72%' : 'bottom 74%', scrub: 0.6 }, (tl) => points.forEach((p, i) => {
    tl.fromTo(p, { x: -34 }, { x: 0, ease: 'power2.out', duration: 0.5 }, i * 0.3)
      .fromTo(p.querySelector('.hub-glow'), { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, ease: 'back.out(2.2)', duration: 0.45 }, i * 0.3 + 0.1);
  }));
};
