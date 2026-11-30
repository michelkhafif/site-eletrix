/** Geometria e física do carrossel em profundidade (ProjectCarousel). Sem DOM: só contas. */

/** Rigidez da mola (1/s): maior assenta mais depressa. Automática macia, arraste com inércia, botões diretos. */
export const STIFFNESS = { auto: 6.2, fling: 6.8, manual: 9 } as const;

/** Maior impulso aceito de um gesto, em cartões por segundo. */
export const FLICK = 22;

/** Quanto o impulso leva adiante: segundos de movimento na velocidade em que o gesto foi solto. */
const GLIDE = 0.2;

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const round = (v: number) => Math.round(v * 1000) / 1000;
/** Luz em passos de 1/100: imperceptível, e o estilo deixa de ser reescrito em quadros quase iguais. */
const light = (v: number) => Math.round(v * 100) / 100;

export const mod = (a: number, n: number) => ((a % n) + n) % n;

/**
 * Como fica um cartão a `d` cartões do centro (com casas decimais): deslocamento em larguras de cartão, escala,
 * escurecimento, legenda, brilho, ordem e opacidade. Contínuo em todo o intervalo: nada muda aos saltos.
 */
export function depthAt(d: number) {
  const a = Math.abs(d);
  const x = a <= 1 ? 0.86 * a : a <= 2 ? 0.86 + 0.64 * (a - 1) : 1.5 + 0.47 * (a - 2);
  const scale = a <= 1 ? 1 - 0.22 * a : a <= 2 ? 0.78 - 0.13 * (a - 1) : Math.max(0.5, 0.65 - 0.09 * (a - 2));
  return {
    x: round(Math.sign(d) * x),
    scale: round(scale),
    shade: light(clamp(a <= 1 ? 0.42 * a : 0.42 + 0.16 * (a - 1), 0, 0.72)),
    caption: light(clamp(1 - 0.72 * a)),
    glow: light(clamp(1 - 1.5 * a)),
    layer: 100 - Math.round(a * 10),
    opacity: light(clamp((3.9 - a) / 0.9)),
  };
}

/** `width` é a largura do cartão em px; 0 (antes de medir) usa a variável --card do CSS. */
export function transformOf({ x, scale }: { x: number; scale: number }, width: number) {
  const shift = width ? `${(x * width).toFixed(2)}px` : `calc(var(--card) * ${x})`;
  return `translate3d(${shift}, 0, 0) scale(${scale})`;
}

/**
 * Onde um gesto solto vai parar: a posição projetada pela velocidade (como a inércia do celular), no máximo
 * quatro cartões adiante. Um peteleco curto sempre passa pelo menos para o vizinho.
 */
export function projectedStop(position: number, startedAt: number, velocity: number) {
  // até 2 / rigidez, a mola já parte desacelerando: não há arrancada depois de soltar
  let to = Math.round(position + velocity * GLIDE);
  const origin = Math.round(startedAt);
  if (Math.abs(velocity) > 0.9 && to === origin) to = origin + Math.sign(velocity);
  // sem impulso, mas com um bom pedaço do caminho feito: segue para o vizinho
  else if (to === origin && Math.abs(position - startedAt) > 0.22) to = origin + Math.sign(position - startedAt);
  const here = Math.round(position);
  return Math.max(here - 4, Math.min(here + 4, to));
}

/**
 * Mola criticamente amortecida entre duas posições, partindo com a velocidade dada: continua o gesto, desacelera
 * sozinha e assenta sem quicar. Calculada pelo tempo decorrido, igual em qualquer taxa de quadros.
 */
export function spring(from: number, to: number, velocity: number, stiffness: number) {
  const a = from - to;
  const b = velocity + stiffness * a;
  return (t: number) => {
    const decay = Math.exp(-stiffness * t);
    const offset = (a + b * t) * decay;
    const v = (b - stiffness * (a + b * t)) * decay;
    const done = t > 0.1 && Math.abs(offset) < 0.0015 && Math.abs(v) < 0.02;
    return { x: done ? to : to + offset, v: done ? 0 : v, done };
  };
}

/**
 * Cartões de cada lado do central que precisam existir: até o primeiro que já fica fora da tela (a folga), entre
 * 2 e 4. `half` é meia largura da área do carrossel medida em cartões.
 */
export function radiusFor(half: number) {
  for (let r = 2; r < 4; r++) {
    const { x, scale } = depthAt(r);
    if (x - scale / 2 > half) return r;
  }
  return 4;
}
