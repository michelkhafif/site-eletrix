/**
 * Motor das cenas ligadas à rolagem. Este módulo (com o GSAP) é um pedaço separado, carregado depois da
 * primeira pintura. Regras, para todas as cenas:
 *  - o HTML nasce no estado final; só a cena, ao ser montada, cria o estado inicial;
 *  - uma cena só é montada quando o seu elemento está fora da tela (nada pisca nem salta diante da pessoa);
 *  - o progresso acompanha a rolagem nos dois sentidos, com uma suavização curta (scrub);
 *  - só transform, opacity, clip-path e stroke-dashoffset se movem;
 *  - a rolagem nunca é presa nem alterada.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { Env, Scene } from './types';
import { hero, cases, hub } from './scenes-top';
import { app, cable, journey, it41 } from './scenes-middle';
import { network, buildings, why } from './scenes-network';
import { words, switchOperator, voices, closing } from './scenes-bottom';
import { cursor, marquee } from './interactions';

const scenes: Record<string, Scene> = {
  hero, cases, hub, app, cable, journey, it41, network, buildings, why, words, switch: switchOperator, voices, closing, marquee,
};

/** Chama `build` na primeira vez que o elemento estiver perto da tela, mas fora dela. */
function whenOffscreen(el: HTMLElement, build: () => void): () => void {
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
  const stop = () => { near.disconnect(); seen.disconnect(); };
  near.observe(el);
  seen.observe(el);
  return stop;
}

export function startScenes(): () => void {
  gsap.registerPlugin(ScrollTrigger);
  // a barra do navegador do celular aparece e some ao rolar: não recalcular tudo por causa disso
  ScrollTrigger.config({ ignoreMobileResize: true });

  const media = gsap.matchMedia();
  media.add(
    { motion: '(prefers-reduced-motion: no-preference)', wide: '(min-width: 1024px)', narrow: '(max-width: 1023px)', fine: '(hover: hover) and (pointer: fine)' },
    (context) => {
      const c = context.conditions as Record<string, boolean>;
      if (!c.motion) return;
      const env: Env = { wide: c.wide, fine: c.fine };
      const cleanups: (() => void)[] = [];
      const build = (el: HTMLElement) => context.add(() => {
        const clean = scenes[el.dataset.scene!]?.(el, env);
        if (clean) cleanups.push(clean);
        el.dataset.sceneReady = '';
        cleanups.push(() => delete el.dataset.sceneReady);
      });
      document.querySelectorAll<HTMLElement>('[data-scene]').forEach((el) => {
        // o hero e a faixa de logos começam no topo, no ponto zero: podem ser montados já
        if (el.dataset.scene === 'hero' || el.dataset.scene === 'marquee') build(el);
        else cleanups.push(whenOffscreen(el, () => build(el)));
      });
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

  return () => { clearTimeout(timer); ro.disconnect(); media.revert(); };
}
