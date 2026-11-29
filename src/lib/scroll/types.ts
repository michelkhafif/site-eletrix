export type Env = {
  /** a partir de 1024 px: composições lado a lado, efeitos com mais distância */
  wide: boolean;
  /** mouse de verdade: reações ao cursor */
  fine: boolean;
};

/** Uma cena: recebe o elemento marcado com data-scene. Pode devolver uma limpeza do que não for do GSAP. */
export type Scene = (el: HTMLElement, env: Env) => void | (() => void);

/** O navegador sabe ligar animações CSS à rolagem? Então o parallax puro roda no compositor, sem JavaScript. */
export const cssScroll = () => typeof CSS !== 'undefined' && CSS.supports('animation-timeline: view()');

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
/** progresso de um trecho [a, b] dentro de um progresso geral */
export const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
