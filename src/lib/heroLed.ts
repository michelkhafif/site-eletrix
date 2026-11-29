/**
 * A "cobrinha de luz" do hero: a coreografia e o desenho, calculados no build. O resultado é o arquivo
 * /hero-led.svg, que o navegador só busca depois de a página carregar (não pesa na primeira pintura).
 */
import led from '@/data/hero-led.json';

type Seg = { id: string; d: string };

/** Comprimento aproximado de um caminho SVG com comandos M, L e C absolutos. */
function pathLen(d: string): number {
  const tokens = d.match(/[MLC]|-?[\d.]+/g) ?? [];
  let i = 0, x = 0, y = 0, total = 0, cmd = 'M';
  const n = () => Number(tokens[i++]);
  while (i < tokens.length) {
    if (/[MLC]/.test(tokens[i])) cmd = tokens[i++];
    if (cmd === 'M') { x = n(); y = n(); cmd = 'L'; }
    else if (cmd === 'L') { const nx = n(), ny = n(); total += Math.hypot(nx - x, ny - y); x = nx; y = ny; }
    else {
      const [ax, ay, bx, by, cx, cy] = [n(), n(), n(), n(), n(), n()];
      let px = x, py = y;
      for (let k = 1; k <= 24; k++) {
        const t = k / 24, u = 1 - t;
        const qx = u * u * u * x + 3 * u * u * t * ax + 3 * u * t * t * bx + t * t * t * cx;
        const qy = u * u * u * y + 3 * u * u * t * ay + 3 * u * t * t * by + t * t * t * cy;
        total += Math.hypot(qx - px, qy - py); px = qx; py = qy;
      }
      x = cx; y = cy;
    }
  }
  return total;
}

/** Coreografia: cada passo começa quando a luz do anterior está quase no fim. Itens juntos correm em paralelo. */
const choreography = [['cabo'], ['plugue'], ['porta', 'tampa'], ['carro', 'paralama'], ['totem'], ['carregador'], ['tomada'], ['orelhao2'], ['predio', 'predio2']];
const SPEED = 540; // unidades da foto por segundo
const SNAKE = { head: 34, body: 110, tail: 240 };
const FIRST = 0.4; // quando a luz entra pela primeira vez (s)

const segments = led.segments as Seg[];

/**
 * Cada passo começa quando o anterior está em 82% do caminho, inclusive de uma volta para a outra:
 * o próximo "cabo" sai enquanto a luz ainda termina o prédio. Por isso o laço não tem intervalo nem salto.
 */
function timeline() {
  let t = FIRST;
  const plan: { seg: Seg; start: number; len: number; tail: number }[] = [];
  for (const group of choreography) {
    let longest = 0;
    for (const id of group) {
      const seg = segments.find((s) => s.id === id)!;
      const len = pathLen(seg.d);
      plan.push({ seg, start: t, len, tail: Math.min(SNAKE.tail, len * 0.7) });
      longest = Math.max(longest, len);
    }
    t += (longest / SPEED) * 0.82;
  }
  return { plan, period: t - FIRST };
}

const f = (v: number) => Number(v.toFixed(4));

/** Camadas do traço: brilho largo, rastro, corpo, brilho da ponta e ponta quase branca. */
const layers: { cls: string; dash: 'head' | 'body' | 'tail' }[] = [
  { cls: 'led-halo', dash: 'body' },
  { cls: 'led-tail', dash: 'tail' },
  { cls: 'led-body', dash: 'body' },
  { cls: 'led-glow', dash: 'head' },
  { cls: 'led-head', dash: 'head' },
];

export function heroLedSvg(): string {
  const { plan, period } = timeline();
  const groups = plan.map((p) => {
    // comprimentos em frações do caminho (pathLength = 1)
    const dash = { head: Math.min(SNAKE.head, p.len * 0.2) / p.len, body: Math.min(SNAKE.body, p.len * 0.4) / p.len, tail: p.tail / p.len };
    const paths = layers.map((l) => `<path d="${p.seg.d}" pathLength="1" class="${l.cls}" data-dash="${f(dash[l.dash])}" style="stroke-dasharray:${f(dash[l.dash])} 3;stroke-dashoffset:${f(dash[l.dash])}"/>`).join('');
    return `<g class="led-seg" data-seg="${p.seg.id}" data-start="${f(p.start)}" data-end="${f(p.start + (p.len + p.tail) / SPEED)}" data-travel="${f(1 + dash.tail)}" style="display:none">${paths}</g>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${led.w} ${led.h}" preserveAspectRatio="xMidYMid slice" class="h-full w-full" focusable="false" data-period="${f(period)}" data-first="${FIRST}">${groups}</svg>`;
}
