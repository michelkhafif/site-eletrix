'use client';
import { useEffect, useRef, useState } from 'react';
import mapSummary from '@/data/map.generated.json';
import { withBase } from '@/config/site';

const ALT = 'Mapa do Brasil com as estações da Eletrix, do Pará ao Rio Grande do Sul, e um detalhe ampliado da Grande São Paulo';

/** Os halos divididos em três camadas; em cada uma, um gradiente elíptico por halo (raio em % da largura e da altura). */
const glows = [0, 1, 2].map((layer) => mapSummary.pulses
  .filter((_, i) => i % 3 === layer)
  .map(([x, y, d]) => `radial-gradient(${(d * 0.75).toFixed(2)}% ${((d * 0.75 * mapSummary.main[0]) / mapSummary.main[1]).toFixed(2)}% at ${x}% ${y}%, rgba(16,183,255,.85), rgba(16,183,255,0) 100%)`)
  .join(','));

/**
 * O mapa é um SVG estático. Os pins caem em sequência, região por região, na primeira vez que o mapa
 * entra na tela: como a animação mora dentro do arquivo e começa quando a imagem é criada, a imagem só
 * é colocada na página nessa hora (o arquivo já foi baixado um pouco antes). Sem JavaScript, aparece a
 * versão parada. O espaço fica reservado, então nada se desloca.
 */
export function StationsMap() {
  const ref = useRef<HTMLElement>(null);
  const [show, setShow] = useState(false);
  // os halos só pulsam com o mapa na tela
  const [live, setLive] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      fetch(withBase(still ? '/mapa/rede-brasil-parado.svg' : '/mapa/rede-brasil.svg')).catch(() => {});
    }, { rootMargin: '1400px 0px' });
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { seen.disconnect(); setShow(true); } }, { threshold: 0.08 });
    const watch = new IntersectionObserver(([e]) => setLive(e.intersectionRatio > 0.15), { threshold: [0, 0.15, 0.3] });
    near.observe(el);
    seen.observe(el);
    if (!still) watch.observe(el);
    return () => { near.disconnect(); seen.disconnect(); watch.disconnect(); };
  }, []);

  const size = { width: mapSummary.main[0], height: mapSummary.main[1] };
  return (
    <figure ref={ref} className="relative mx-auto w-full max-w-[560px]">
      <div className="relative" style={{ aspectRatio: `${size.width} / ${size.height}` }}>
        {show && (
          <div aria-hidden="true" className="map-pulses" data-live={live || undefined}>
            {glows.map((background, i) => <i key={i} style={{ backgroundImage: background }} />)}
          </div>
        )}
        {show && (
          <picture>
            <source media="(prefers-reduced-motion: reduce)" srcSet={withBase('/mapa/rede-brasil-parado.svg')} />
            <img src={withBase('/mapa/rede-brasil.svg')} alt={ALT} {...size} decoding="async" className="block h-auto w-full" />
          </picture>
        )}
        <noscript>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={withBase('/mapa/rede-brasil-parado.svg')} alt={ALT} {...size} className="block h-auto w-full" />
        </noscript>
      </div>
      <figcaption className="absolute -translate-y-full pb-1.5 text-[0.72rem] font-semibold text-brand-300 sm:text-sm" style={{ left: `${mapSummary.inset.left}%`, top: `${mapSummary.inset.top}%` }}>Grande São Paulo</figcaption>
    </figure>
  );
}
