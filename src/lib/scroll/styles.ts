/**
 * Regras que só importam com as cenas montadas (estados iniciais, luzes, camadas, parallax em CSS, foco).
 * Ficam fora do CSS global para não pesar na primeira pintura: entram junto com o GSAP.
 */
export const sceneStyles = `
/* O que se move ganha camada própria enquanto a sua cena está na tela: o navegador recompõe em vez de redesenhar */
[data-near] :is([data-card], .case-parallax, .hub-parallax, .hub-arrive, .hub-halo, .hero-zoom, .hero-dim, .hero-lift, .hub-point, .hub-glow, .app-rise, .it41-card, figcaption, .carousel-stage, .why-zoom, .why-body, .why-bar, .why-curtain, .why-inset, .switch-card, .switch-card li, .vaga-photo, .vaga-dim, .map-base, .journey-fill, .journey-tip, .cable-fill, .cable-tip, .bar-fill, .ring-half i, .ring-head, .seal-in, .seal-out) { will-change: transform, opacity; }
[data-near] :is(.map-lines svg, .hub-trace) { will-change: transform; }
[data-near] :is(.pn-track, .pn-reflexo) { will-change: transform; }
[data-near] .pn-apagada { will-change: opacity; }
.closing[data-near] > section { will-change: transform; }

[data-focus] :is(.pn-sobe, .pn-tampa) { transform: none !important; }
[data-focus] .pn-apagada { opacity: 0 !important; }

/* Parallax puro direto no CSS, onde o navegador permite: anda junto com a rolagem, fora da thread principal.
   Nos outros navegadores, o GSAP faz o mesmo (scenes-top.ts). */
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    [data-scene='hero'][data-scene-ready] .hero-zoom { animation: hero-zoom linear both; animation-timeline: scroll(root); animation-range: 0 100svh; }
    [data-scene='hero'][data-scene-ready] .hero-dim { animation: hero-dim linear both; animation-timeline: scroll(root); animation-range: 0 100svh; }
    .case-cell { view-timeline: --case block; }
    [data-scene='cases'][data-scene-ready] .case-parallax { animation: case-drift linear both; animation-timeline: --case; animation-range: cover 0% cover 100%; }
    .hub-photo { view-timeline: --hub-photo block; }
    [data-scene='hub'][data-scene-ready] .hub-parallax { animation: hub-drift linear both; animation-timeline: --hub-photo; animation-range: cover 0% cover 100%; }
  }
  @media (min-width: 768px) and (prefers-reduced-motion: no-preference) { [data-scene='hero'][data-scene-ready] .hero-zoom { animation-name: hero-zoom-wide; } }
  @media (min-width: 1024px) and (prefers-reduced-motion: no-preference) {
    [data-scene='hero'][data-scene-ready] .hero-lift { animation: hero-lift linear both; animation-timeline: scroll(root); animation-range: 0 100svh; }
  }
}
@keyframes hero-zoom { to { transform: scale(1.08); } }
@keyframes hero-zoom-wide { to { transform: translate3d(0, 40px, 0) scale(1.08); } }
@keyframes hero-dim { to { opacity: 0.62; } }
@keyframes hero-lift { to { transform: translate3d(0, -96px, 0); } }
/* distâncias em px: com porcentagem o navegador recalcula o estilo na thread principal a cada quadro */
@keyframes case-drift { from { transform: translate3d(0, -15px, 0) scale(1.12); } to { transform: translate3d(0, 15px, 0) scale(1.12); } }
@keyframes hub-drift { from { transform: translate3d(0, -30px, 0) scale(1.14); } to { transform: translate3d(0, 30px, 0) scale(1.14); } }

/* Foco do teclado dentro de uma cena: o conteúdo fica no estado final, legível e no lugar */
[data-focus] :is([data-card], .hub-arrive, .hub-point, .hub-glow, .app-rise, .it41-card, figcaption, .carousel-stage, .switch-card, .switch-card li, .why-body, .why-inset, .hero-lift), .closing[data-focus] > section { opacity: 1 !important; transform: none !important; animation: none !important; }

.journey[data-live] .journey-node, .journey[data-live] .journey-on, .journey[data-live] .journey-icon { transition: opacity 340ms ease, transform 560ms var(--ease-spring), scale 560ms var(--ease-spring); }

.journey[data-armed] > li:not([data-lit]) .journey-node { color: #a9b8cf; scale: 0.86; }

.journey[data-armed] > li:not([data-lit]) .journey-on { opacity: 0; transform: scale(0.4); }

.journey[data-armed] > li:not([data-lit]) .journey-icon { opacity: 0.45; transform: scale(0.7) rotate(-25deg); }

/* Luz que acompanha o mouse sobre cartões escuros; toque com resposta no celular */
@media (hover: hover) and (pointer: fine) {
  [data-spot] { position: relative; }
  [data-spot]::after { content: ''; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; opacity: 0; transition: opacity 360ms ease; background: radial-gradient(440px circle at var(--mx, 50%) var(--my, 0%), rgba(16, 183, 255, 0.2), rgba(16, 183, 255, 0.05) 40%, transparent 68%); }
  [data-spot]:hover::after { opacity: 1; }
}
@media (hover: none) {
  .case-card { transition: transform 420ms var(--ease-spring); }
  .case-card:active { transform: scale(0.975); transition-duration: 120ms; }
}

.app-grid[data-armed] .ring-head { opacity: 1; }

.app-grid[data-full] .ring-head { opacity: 0; }

.app-grid[data-full] .ring-label { background: #10b7ff; color: #050b14; scale: 1.12; }

.app-grid[data-full] .ring-label svg { color: #050b14; }

/* carga completa: uma onda sai do anel, uma vez */

.charge-ring::after { content: ''; position: absolute; inset: 1.5%; border-radius: 50%; border: 2px solid #10b7ff; opacity: 0; }

@keyframes ring-wave { from { opacity: 0.9; transform: scale(1); } to { opacity: 0; transform: scale(1.16); } }

.app-grid[data-armed][data-full] .charge-ring::after { animation: ring-wave 1000ms var(--ease-out); }

.app-grid[data-armed] .app-step:not([data-lit]) .app-num { background: #e3e7ec; color: #4a5b72; transform: scale(0.84); }

.vaga-flow[data-armed] .vaga-stop:not([data-lit]) { color: #a9b8cf; }

.vaga-flow[data-armed] .vaga-stop:not([data-lit]) .vaga-on { opacity: 0; transform: scale(0.3); }

.vaga-flow[data-armed]:not([data-full]) .cable-plug { background: #fff; color: #066a9b; box-shadow: 0 0 0 1px #d4dae2; translate: 0 10px; }

.vaga-flow[data-armed][data-full] .cable-plug::after { animation: plug-spark 800ms var(--ease-out); }

@keyframes plug-spark { from { opacity: 1; transform: scale(1); } to { opacity: 0; transform: scale(2.4); } }

.map-figure[data-armed]:not([data-pins]) .map-pins, .map-figure[data-armed]:not([data-pins]) .map-pulses { opacity: 0; }

/* selo apagado: sem fundo e sem o brilho do ponto, com o texto sempre legível */

[data-chips][data-armed] li:not([data-lit]) { scale: 0.92; border-color: rgba(255, 255, 255, 0.2); background: transparent; color: #a9b8cf; }

[data-chips][data-armed] li:not([data-lit]) span { opacity: 0.35; box-shadow: none; }

[data-scene='why'][data-scene-ready] .why-curtain { opacity: 1; }

[data-scene='why'][data-scene-ready] .why-photo:not([data-open]) { box-shadow: none; }

.quote mark.mk-armed { background-image: none; }

.mk { position: relative; z-index: 0; white-space: nowrap; }

.mk i { position: absolute; z-index: -1; left: 0; right: 0; bottom: 0.2em; height: 0.34em; background: rgba(16, 183, 255, 0.55); transform-origin: left; }

.mk-join i { right: -0.3em; }

.quote-light .mk i { background: rgba(16, 183, 255, 0.34); }
`;

export function addSceneStyles(): () => void {
  const style = document.createElement('style');
  style.dataset.cenas = '';
  style.textContent = sceneStyles;
  document.head.appendChild(style);
  return () => style.remove();
}
