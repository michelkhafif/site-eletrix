/** Títulos que carregam, troca de operador, depoimentos e o fechamento com o símbolo. */
import { gsap } from 'gsap';
import type { Scene } from './types';
import { scrubbed } from './scrub';

const q = <T extends Element = HTMLElement>(el: Element, s: string) => Array.from(el.querySelectorAll(s)) as unknown as T[];

/** Divide o texto em palavras (o texto lido continua o mesmo) e devolve como desfazer. */
function splitWords(el: Element, make: (word: string) => HTMLElement): [HTMLElement[], () => void] {
  const original = el.textContent ?? '';
  const words: HTMLElement[] = [];
  el.textContent = '';
  original.split(/(\s+)/).forEach((part) => {
    if (!part.trim()) { el.append(part); return; }
    const w = make(part);
    words.push(w);
    el.append(w);
  });
  return [words, () => { el.textContent = original; }];
}

/** Título que "carrega": as palavras vão do apagado ao cheio conforme a leitura avança. */
export const words: Scene = (el) => {
  const [list, undo] = splitWords(el, (word) => Object.assign(document.createElement('span'), { textContent: word }));
  // peças miúdas são redesenhadas no lugar (force3D: false): dezenas de camadas custariam mais que a pintura
  scrubbed({ trigger: el, start: 'top 88%', end: 'top 46%', scrub: 0.5 }, (tl) => tl.fromTo(list, { opacity: 0.36 }, { opacity: 1, ease: 'none', force3D: false, stagger: 0.6, duration: 1 }));
  return undo;
};

/** Troca de operador: o cartão vira para a frente e os itens vão sendo marcados. */
export const switchOperator: Scene = (el, { wide }) => {
  const card = el.querySelector('.switch-card')!;
  const items = q(card, 'li');
  const first = wide ? 0.55 : 0.2, gap = wide ? 0.22 : 0.17;
  scrubbed({ trigger: card.parentElement, start: wide ? 'top 86%' : 'top 96%', end: wide ? 'top 30%' : 'top 54%', scrub: 0.6 }, (tl) => {
    tl.fromTo(card, wide ? { x: 120, rotationY: -24, opacity: 0.35, transformPerspective: 1100, transformOrigin: '100% 50%' } : { y: 56, scale: 0.92, opacity: 0.6 },
      { x: 0, y: 0, rotationY: 0, scale: 1, opacity: 1, ease: 'power2.out', duration: wide ? 1 : 0.6 }, 0);
    items.forEach((li, i) => {
      tl.fromTo(li.firstElementChild, { scale: 0, rotation: -90 }, { scale: 1, rotation: 0, force3D: false, ease: 'back.out(2.6)', duration: 0.35 }, first + i * gap)
        .fromTo(li, { opacity: 0.45 }, { opacity: 1, ease: 'none', duration: 0.3 }, first + i * gap);
    });
  });
};

/** Depoimentos: o marca-texto passa palavra por palavra pelo trecho que resume o resultado. */
export const voices: Scene = (el) => {
  const undo = q(el, 'mark').map((mark) => {
    const [list, restore] = splitWords(mark, (word) => {
      const span = document.createElement('span');
      span.className = 'mk';
      const bar = document.createElement('i');
      bar.setAttribute('aria-hidden', 'true');
      span.append(bar, word);
      return span;
    });
    mark.classList.add('mk-armed');
    // o espaço entre duas palavras marcadas entra na barra da anterior, para a marca ficar contínua
    list.slice(0, -1).forEach((s) => s.classList.add('mk-join'));
    scrubbed({ trigger: mark, start: 'top 82%', end: 'bottom 48%', scrub: 0.5 }, (tl) => tl.fromTo(list.map((s) => s.firstElementChild), { scaleX: 0 }, { scaleX: 1, ease: 'none', force3D: false, stagger: 1, duration: 1 }));
    return () => { mark.classList.remove('mk-armed'); restore(); };
  });
  return () => undo.forEach((f) => f());
};

/**
 * Momento de destaque 3: o bloco de contato sobe por cima da seção anterior como um cartão e, na borda, o símbolo
 * da Eletrix se desenha: a linha chega, o círculo se fecha, o ponto azul acende e a linha segue.
 */
export const closing: Scene = (el) => {
  const card = el.querySelector(':scope > section')!;
  const seal = el.querySelector<HTMLElement>('.seal')!;
  // começa encostado no fim da seção anterior (64 px abaixo do lugar final) e sobe por cima dela
  gsap.fromTo(card, { y: 64, scale: 0.94, transformOrigin: '50% 0%' }, { y: 0, scale: 1, ease: 'power1.out', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 46%', scrub: 0.6 } });
  scrubbed({ trigger: el, start: 'top 82%', end: 'top 18%', scrub: 0.8, onUpdate: (s) => seal.toggleAttribute('data-full', s.progress > 0.985) }, (tl) => tl
    .fromTo(seal.querySelector('.seal-in'), { scaleX: 0 }, { scaleX: 1, duration: 0.8 }, 0)
    .fromTo(q(seal, '.seal-arc'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.7 }, 0.7)
    .fromTo(q(seal, '.seal-ring'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.55 }, 1.15)
    .fromTo(seal.querySelector('.seal-out'), { scaleX: 0 }, { scaleX: 1, duration: 0.8 }, 1.6), { ease: 'none' });
  return () => seal.removeAttribute('data-full');
};
