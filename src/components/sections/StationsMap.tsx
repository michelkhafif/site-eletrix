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
 * O mapa em camadas: a base (divisas), as linhas da rede (SVG colocado na própria página, para a cena de
 * rolagem desenhá-las), os pins e os halos. A animação de queda dos pins mora no arquivo e começa quando a
 * imagem é criada, por isso ela só entra na página quando o mapa aparece. Sem cena (antes de o GSAP chegar,
 * ou com movimento reduzido) o mapa fica completo; sem JavaScript, aparecem a base e os pins parados.
 */
export function StationsMap() {
  const ref = useRef<HTMLDivElement>(null);
  const lines = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [show, setShow] = useState(false);
  // os halos só pulsam com o mapa na tela
  const [live, setLive] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const close = new IntersectionObserver(([e]) => { if (e.isIntersecting) { close.disconnect(); setNear(true); } }, { rootMargin: '1400px 0px' });
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { seen.disconnect(); setShow(true); } }, { threshold: 0.08 });
    const watch = new IntersectionObserver(([e]) => setLive(e.intersectionRatio > 0.15), { threshold: [0, 0.15, 0.3] });
    close.observe(el);
    seen.observe(el);
    if (!still) watch.observe(el);
    return () => { close.disconnect(); seen.disconnect(); watch.disconnect(); };
  }, []);

  // perto da tela: busca as linhas (arquivo próprio do site) e adianta o arquivo dos pins
  useEffect(() => {
    if (!near) return;
    const control = new AbortController();
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    fetch(withBase(still ? '/mapa/rede-pins-parado.svg' : '/mapa/rede-pins.svg'), { signal: control.signal }).catch(() => {});
    fetch(withBase('/mapa/rede-linhas.svg'), { signal: control.signal })
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
      .then((svg) => {
        if (!lines.current) return;
        lines.current.innerHTML = svg;
        ref.current?.dispatchEvent(new Event('map:lines'));
      })
      .catch(() => {}); // sem as linhas, o mapa continua completo
    return () => control.abort();
  }, [near]);

  const size = { width: mapSummary.main[0], height: mapSummary.main[1] };
  return (
    <figure className="relative mx-auto w-full max-w-[560px]">
      <div ref={ref} className="map-figure relative" style={{ aspectRatio: `${size.width} / ${size.height}` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={withBase('/mapa/rede-base.svg')} alt={ALT} {...size} loading="lazy" decoding="async" className="map-base" />
        <div ref={lines} aria-hidden="true" className="map-lines" data-hub={`${mapSummary.hub.x}% ${mapSummary.hub.y}%`} data-reach={mapSummary.hub.reach} />
        {show && (
          <picture>
            <source media="(prefers-reduced-motion: reduce)" srcSet={withBase('/mapa/rede-pins-parado.svg')} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={withBase('/mapa/rede-pins.svg')} alt="" {...size} decoding="async" className="map-pins" />
          </picture>
        )}
        {show && (
          <div aria-hidden="true" className="map-pulses" data-live={live || undefined}>
            {glows.map((background, i) => <i key={i} style={{ backgroundImage: background }} />)}
          </div>
        )}
        <noscript>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={withBase('/mapa/rede-pins-parado.svg')} alt="" {...size} className="map-pins" />
        </noscript>
        <figcaption className="absolute z-[4] -translate-y-full pb-1.5 text-[0.72rem] font-semibold text-brand-300 sm:text-sm" style={{ left: `${mapSummary.inset.left}%`, top: `${mapSummary.inset.top}%` }}>Grande São Paulo</figcaption>
      </div>
    </figure>
  );
}
