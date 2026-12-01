/**
 * Painel de gestão (momento de destaque): a seção fica parada por um trecho curto (position: sticky, sem prender a
 * rolagem) e a história acontece com a rolagem, nos dois sentidos:
 *   entrada    o notebook sobe e a tampa se abre; a tela "liga" na visão geral e os pins acendem no mapa;
 *   trecho 1   chega o aviso de uma recarga iniciada pelo app e dois números saltam da tela;
 *   trecho 2   o painel rola por dentro da tela até os gráficos, que crescem;
 *   trecho 3   rola até a lista de estações, as linhas entram e os botões de relatório se destacam.
 * O deslocamento segue o dedo (scrub); as peças entram por transições curtas (lib/painel/css.ts).
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { clamp, span, type Scene } from './types';

/** Onde a tela muda de lugar ao longo do trecho parado (0 a 1). */
const MOVE = [[0.27, 0.41], [0.61, 0.75]] as const;
/** Início e fim de cada um dos quatro itens. */
const ITEMS = [[0, 0.34], [0.34, 0.68], [0.68, 0.86], [0.86, 1]] as const;
/** Para onde cada item leva quando tocado. */
const STOPS = [0.14, 0.5, 0.8, 0.93];
const ease = gsap.parseEase('power2.inOut');
const out = gsap.parseEase('power2.out');

export const painel: Scene = (el) => {
  // tela baixa (celular deitado): sem trecho parado, a seção fica no estado final
  const short = window.matchMedia('(max-height: 560px)');
  if (short.matches) return;
  const q = (s: string) => el.querySelector<HTMLElement>(s)!;
  const track = q('.pn-trilho'), stage = q('.pn-palco'), rise = q('.pn-sobe'), lid = q('.pn-tampa'), off = q('.pn-apagada'),
    halo = q('.pn-halo'), shine = q('.pn-reflexo'), screen = q('.pn-conteudo');
  const bars = Array.from(el.querySelectorAll<HTMLElement>('.pn-barra > span'));
  const narrow = window.matchMedia('(max-width: 767px)');
  const top = () => parseFloat(getComputedStyle(stage).top) || 72;
  // montada com a seção já à vista (endereço com #painel, por exemplo): começa aberta, sem refazer a entrada
  const late = track.getBoundingClientRect().top < window.innerHeight * 0.9;
  const state = { intro: late ? 1 : 0, p: 0 };
  let phase = -1, powered = false;
  const counts = new Map<HTMLElement, gsap.core.Tween>();

  const count = (f: number) => el.querySelectorAll<HTMLElement>(`.pn-ficha[data-f="${f}"] [data-count]`).forEach((node) => {
    const { count: target, decimals = '0', prefix = '', suffix = '' } = node.dataset;
    const to = Number(target), d = Number(decimals), v = { n: to * 0.35 };
    const write = () => { node.textContent = `${prefix}${v.n.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d })}${suffix}`; };
    counts.get(node)?.kill();
    write();
    counts.set(node, gsap.to(v, { n: to, duration: 1.1, ease: 'power3.out', onUpdate: write }));
  });

  const draw = () => {
    const { intro, p } = state;
    // entrada
    const open = out(clamp(intro / 0.92));
    if (open >= 0.999) { lid.style.transform = ''; rise.style.transform = ''; }
    else if (narrow.matches) { lid.style.transform = ''; rise.style.transform = `translate3d(0,${((1 - open) * 46).toFixed(1)}px,0) rotateX(${((1 - open) * 34).toFixed(2)}deg) scale(${(0.86 + 0.14 * open).toFixed(4)})`; }
    else {
      lid.style.transform = `rotateX(${((open - 1) * 84).toFixed(2)}deg)`;
      rise.style.transform = `translate3d(0,${((1 - open) * 70).toFixed(1)}px,0) rotateX(${((1 - open) * 9).toFixed(2)}deg) scale(${(0.88 + 0.12 * open).toFixed(4)})`;
    }
    const light = span(intro, 0.46, 0.76);
    off.style.opacity = (1 - light).toFixed(3);
    halo.style.opacity = (0.25 + 0.75 * light).toFixed(3);
    const on = intro > 0.66;
    if (on !== powered) { powered = on; el.toggleAttribute('data-ligado', on); if (on) count(Math.max(0, phase)); }

    // o painel rola por dentro da tela
    const k = ease(span(p, MOVE[0][0], MOVE[0][1])) + ease(span(p, MOVE[1][0], MOVE[1][1]));
    const page = screen.querySelector<HTMLElement>('.pn-track');
    if (page) page.style.transform = `translate3d(0,${(-k * 33.3334).toFixed(3)}%,0)`;
    shine.style.transform = `translate3d(${(-30 + 60 * p).toFixed(2)}%,0,0)`;
    const f = k < 0.5 ? 0 : k < 1.5 ? 1 : 2;
    if (f !== phase) { phase = f; el.dataset.fase = String(f); if (powered) count(f); }
    el.toggleAttribute('data-pins', on);
    el.toggleAttribute('data-aviso', on && p > 0.07 && k < 0.25);
    el.toggleAttribute('data-barras', k > 0.55);
    el.toggleAttribute('data-linhas', k > 1.4);
    el.toggleAttribute('data-exportar', p > 0.855);

    const item = ITEMS.findIndex(([, b]) => p < b);
    el.dataset.item = String(item < 0 ? 3 : item);
    bars.forEach((b, i) => { b.style.transform = `scaleX(${span(p, ITEMS[i][0], ITEMS[i][1]).toFixed(4)})`; });
  };

  el.dataset.vivo = '';
  if (!late) {
    gsap.fromTo(state, { intro: 0 }, { intro: 1, ease: 'none', onUpdate: draw, scrollTrigger: { trigger: track, start: () => (narrow.matches ? 'top 72%' : 'top 60%'), end: () => `top ${top() + 8}px`, scrub: 0.5, invalidateOnRefresh: true } });
  }
  gsap.fromTo(state, { p: 0 }, { p: 1, ease: 'none', onUpdate: draw, scrollTrigger: { trigger: track, start: () => `top ${top()}px`, end: 'bottom bottom', scrub: 0.5, invalidateOnRefresh: true } });
  draw();

  const ready = () => { draw(); ScrollTrigger.update(); };
  const jump = (e: Event) => {
    const i = (e as CustomEvent<number>).detail;
    const start = track.getBoundingClientRect().top + window.scrollY - top();
    window.scrollTo({ top: start + STOPS[i] * (track.offsetHeight - stage.offsetHeight), behavior: 'smooth' });
  };
  el.addEventListener('painel:tela', ready);
  el.addEventListener('painel:ir', jump);

  return () => {
    el.removeEventListener('painel:tela', ready);
    el.removeEventListener('painel:ir', jump);
    counts.forEach((t) => t.progress(1).kill());
    ['vivo', 'ligado', 'pins', 'aviso', 'barras', 'linhas', 'exportar'].forEach((a) => el.removeAttribute(`data-${a}`));
    el.dataset.fase = '0';
    el.dataset.item = '0';
    [rise, lid, off, halo, shine, ...bars, screen.querySelector<HTMLElement>('.pn-track')].forEach((n) => n?.removeAttribute('style'));
  };
};
