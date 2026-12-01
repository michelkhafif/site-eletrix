/**
 * Motor das cenas ligadas à rolagem. Este módulo (com o GSAP) é um pedaço separado, carregado depois da
 * primeira pintura. Regras, para todas as cenas:
 *  - o HTML nasce no estado final; só a cena, ao ser montada, cria o estado inicial;
 *  - uma cena só é montada quando o seu elemento está fora da tela (nada pisca nem salta diante da pessoa);
 *  - o progresso acompanha a rolagem nos dois sentidos, com uma suavização curta (scrub);
 *  - só transform, opacity, clip-path e stroke-dashoffset se movem;
 *  - a rolagem nunca é presa nem alterada (o painel de gestão usa position: sticky por um trecho curto).
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { Env, Scene } from './types';
import { hero, cases, hub } from './scenes-top';
import { app, cable, journey, it41 } from './scenes-middle';
import { network, buildings, why } from './scenes-network';
import { words, switchOperator, voices, closing } from './scenes-bottom';
import { painel } from './scenes-panel';
import { cursor, marquee } from './interactions';
import { addSceneStyles } from './styles';

const scenes: Record<string, Scene> = {
  hero, cases, hub, app, painel, cable, journey, it41, network, buildings, why, words, switch: switchOperator, voices, closing, marquee,
};

const idle = (run: () => void) => (typeof window.requestIdleCallback === 'function' ? window.requestIdleCallback(run, { timeout: 2500 }) : window.setTimeout(run, 120));

/**
 * Chama `build` uma vez, com o elemento fora da tela: na fila de quando o navegador está livre (assim a montagem
 * não disputa quadros com a rolagem) ou, se a pessoa chegar antes, quando ele se aproximar.
 */
function whenOffscreen(el: HTMLElement, build: () => void, queue: (() => void)[]): () => void {
  let done = false;
  const check = () => {
    if (done) return;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.96 && r.bottom > 0) return;
    done = true;
    stop();
    build();
  };
  const near = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) check(); }, { rootMargin: '120% 0px' });
  const seen = new IntersectionObserver(check);
  const stop = () => { done = true; near.disconnect(); seen.disconnect(); };
  near.observe(el);
  seen.observe(el);
  queue.push(check);
  return stop;
}

/**
 * Teclado: a seção que recebe o foco vai direto ao estado final (data-focus, em globals.css), para o elemento
 * focado nunca estar deslocado ou apagado no meio de uma cena; se preciso, a página se ajusta para mostrá-lo.
 */
function keyboard(): () => void {
  const into = (e: FocusEvent) => {
    const target = e.target as HTMLElement;
    if (!target.matches?.(':focus-visible')) return;
    let inside = false;
    for (let el = target.closest<HTMLElement>('[data-scene]'); el; el = el.parentElement?.closest<HTMLElement>('[data-scene]') ?? null) { el.dataset.focus = ''; inside = true; }
    if (!inside) return;
    requestAnimationFrame(() => {
      const r = target.getBoundingClientRect();
      if (r.top < 88 || r.bottom > window.innerHeight - 24) target.scrollIntoView({ block: 'center', behavior: 'instant' });
    });
  };
  const out = (e: FocusEvent) => {
    for (let el = (e.target as HTMLElement).closest<HTMLElement>('[data-focus]'); el; el = el.parentElement?.closest<HTMLElement>('[data-focus]') ?? null) {
      if (!el.contains(e.relatedTarget as Node | null)) delete el.dataset.focus;
    }
  };
  document.addEventListener('focusin', into);
  document.addEventListener('focusout', out);
  return () => { document.removeEventListener('focusin', into); document.removeEventListener('focusout', out); };
}

export function startScenes(): () => void {
  const unstyle = addSceneStyles();
  gsap.registerPlugin(ScrollTrigger);
  // a barra do navegador do celular aparece e some ao rolar: não recalcular tudo por causa disso
  ScrollTrigger.config({ ignoreMobileResize: true, limitCallbacks: true });

  const media = gsap.matchMedia();
  media.add(
    { motion: '(prefers-reduced-motion: no-preference)', wide: '(min-width: 1024px)', narrow: '(max-width: 1023px)', fine: '(hover: hover) and (pointer: fine)' },
    (context) => {
      const c = context.conditions as Record<string, boolean>;
      if (!c.motion) return;
      const env: Env = { wide: c.wide, fine: c.fine };
      const cleanups: (() => void)[] = [];
      // só a cena que está na tela ganha camadas próprias no compositor (data-near): poucas de cada vez
      const near = new IntersectionObserver((entries) => entries.forEach((e) => (e.target as HTMLElement).toggleAttribute('data-near', e.isIntersecting)));
      cleanups.push(() => near.disconnect());
      const build = (el: HTMLElement) => context.add(() => {
        const clean = scenes[el.dataset.scene!]?.(el, env);
        if (clean) cleanups.push(clean);
        el.dataset.sceneReady = '';
        near.observe(el);
        cleanups.push(() => { delete el.dataset.sceneReady; delete el.dataset.near; });
      });
      const queue: (() => void)[] = [];
      document.querySelectorAll<HTMLElement>('[data-scene]').forEach((el) => {
        // o hero e a faixa de logos começam no topo, no ponto zero: podem ser montados já. O painel também: ele é
        // alto (trecho parado) e, se a pessoa já estiver nele, nasce aberto, sem salto (scenes-panel.ts)
        if (['hero', 'marquee', 'painel'].includes(el.dataset.scene!)) build(el);
        else cleanups.push(whenOffscreen(el, () => build(el), queue));
      });
      // uma cena por vez, cada uma em um intervalo livre do navegador
      // com um respiro entre elas, para a montagem não se juntar em uma tarefa longa durante a rolagem
      let pause: ReturnType<typeof setTimeout> | undefined;
      const next = () => { queue.shift()?.(); if (queue.length) pause = setTimeout(() => idle(next), 120); };
      idle(next);
      cleanups.push(() => { clearTimeout(pause); queue.splice(0); });
      if (env.fine) cleanups.push(cursor());
      return () => cleanups.splice(0).reverse().forEach((f) => f());
    },
  );

  // a página muda de altura (fotos, acordeões): os pontos de disparo são recalculados
  let height = document.body.offsetHeight;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const ro = new ResizeObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (Math.abs(document.body.offsetHeight - height) < 3) return;
      height = document.body.offsetHeight;
      ScrollTrigger.refresh();
    }, 250);
  });
  ro.observe(document.body);

  const keys = keyboard();

  return () => { keys(); clearTimeout(timer); ro.disconnect(); media.revert(); unstyle(); };
}
