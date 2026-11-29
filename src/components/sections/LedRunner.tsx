'use client';
import { useEffect, useRef } from 'react';
import { withBase } from '@/config/site';

const FADE_IN = 0.12;
const FADE_OUT = 0.22;
/** Quadros por segundo: suficiente para o movimento parecer contínuo gastando metade do processador. */
const FRAME = 1000 / 32;

/**
 * Busca o desenho da "cobrinha de luz" depois do carregamento e a anima: a cada quadro mexe só nos trechos
 * acesos naquele instante (stroke-dashoffset e opacity). Para quando o hero sai da tela ou a aba é escondida,
 * e não roda com movimento reduzido. Para conferência: window.dispatchEvent(new CustomEvent('led:seek', { detail: 5.6 })).
 */
function run(root: HTMLElement, svg: SVGSVGElement): () => void {
  const period = Number(svg.dataset.period), first = Number(svg.dataset.first);
  const segments = Array.from(root.querySelectorAll<SVGGElement>('.led-seg')).map((g) => ({
    g, on: false, start: Number(g.dataset.start), end: Number(g.dataset.end), travel: Number(g.dataset.travel),
    paths: Array.from(g.querySelectorAll<SVGPathElement>('path')).map((p) => ({ p, dash: Number(p.dataset.dash) })),
  }));
  const render = (now: number, wrap = false) => {
    for (const s of segments) {
      // um trecho que passa do fim da volta continua no começo da seguinte (menos na primeira)
      const t = wrap && now < s.start && now + period <= s.end ? now + period : now;
      if (t < s.start || t > s.end) {
        if (s.on) { s.g.style.opacity = '0'; s.g.style.display = 'none'; s.on = false; }
        continue;
      }
      if (!s.on) { s.g.style.display = ''; s.on = true; }
      const k = (t - s.start) / (s.end - s.start);
      s.g.style.opacity = String(Math.min(1, (t - s.start) / FADE_IN, (s.end - t) / FADE_OUT));
      for (const { p, dash } of s.paths) p.style.strokeDashoffset = String(dash - k * s.travel);
    }
  };

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let raf = 0, last = 0, clock = 0, visible = true, ready = false;
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (now - last < FRAME - 4) return;
    clock += Math.min(now - last, 100) / 1000;
    last = now;
    // a primeira volta começa limpa; depois o relógio dá a volta entre first e first + period
    if (clock >= first + 2 * period) clock -= period;
    const later = clock >= first + period;
    render(later ? clock - period : clock, later);
  };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  const update = () => {
    const go = ready && visible && !motion.matches && !document.hidden;
    if (go && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    if (!go) stop();
    if (motion.matches) render(-1);
  };
  const seek = (e: Event) => { ready = false; stop(); render((e as CustomEvent<number>).detail); };
  const timer = setTimeout(() => { ready = true; update(); }, 300);
  const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); });
  io.observe(root);
  motion.addEventListener('change', update);
  document.addEventListener('visibilitychange', update);
  window.addEventListener('led:seek', seek);
  return () => {
    stop(); clearTimeout(timer); io.disconnect();
    motion.removeEventListener('change', update);
    document.removeEventListener('visibilitychange', update);
    window.removeEventListener('led:seek', seek);
  };
}

export function LedRunner() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const root = ref.current?.closest<HTMLElement>('.hero-media');
    const frame = root?.querySelector<HTMLElement>('.led-frame');
    if (!root || !frame) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const control = new AbortController();
    let stop: (() => void) | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let asked = false;
    const fetchLight = () => {
      if (asked || motion.matches) return;
      asked = true;
      fetch(withBase('/hero-led.svg'), { signal: control.signal })
        .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
        .then((text) => {
          frame.innerHTML = text;
          const svg = frame.querySelector('svg');
          if (svg) stop = run(root, svg);
        })
        .catch(() => { asked = false; }); // sem a luz, a foto continua inteira
    };
    const begin = () => { timer = setTimeout(fetchLight, 200); };
    if (document.readyState === 'complete') begin(); else window.addEventListener('load', begin, { once: true });
    motion.addEventListener('change', fetchLight);
    return () => { control.abort(); clearTimeout(timer); window.removeEventListener('load', begin); motion.removeEventListener('change', fetchLight); stop?.(); frame.innerHTML = ''; };
  }, []);
  return <span ref={ref} hidden />;
}
