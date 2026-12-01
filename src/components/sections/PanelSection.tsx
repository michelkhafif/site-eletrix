'use client';
import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Picture } from '@/components/ui/Picture';
import { contactHref } from '@/data/services';
import { withBase } from '@/config/site';

/** Os destaques que saltam da tela, dois por tela do painel. Números ilustrativos, os mesmos das telas. */
// `shown` é o texto final já escrito: formatar números no navegador carregaria os dados de idioma ao abrir a home
const cards: { f: number; side: 'esq' | 'dir'; icon: IconName; label: string; shown: string; value?: number; decimals?: number; prefix?: string; suffix?: string; note: string }[] = [
  { f: 0, side: 'esq', icon: 'zap', label: 'kWh consumidos', shown: '2.386,40', value: 2386.4, decimals: 2, note: 'em novembro' },
  { f: 0, side: 'dir', icon: 'receipt', label: 'Receita estimada', shown: 'R$ 3.531,87', value: 3531.87, decimals: 2, prefix: 'R$ ', note: 'em novembro' },
  { f: 1, side: 'esq', icon: 'charge', label: 'Recargas', shown: '165', value: 165, note: 'nos últimos 28 dias' },
  { f: 1, side: 'dir', icon: 'car', label: 'Autonomia', shown: '13.600 km', value: 13600, suffix: ' km', note: 'nos últimos 28 dias' },
  { f: 2, side: 'esq', icon: 'pin', label: 'Estações', shown: '8', value: 8, note: '7 online agora' },
  { f: 2, side: 'dir', icon: 'download', label: 'Relatórios', shown: 'Excel', note: 'prontos para baixar' },
];

/** O que a administração acompanha; `f` é a tela em que isso aparece. */
const items: { label: string; f: number }[] = [
  { label: 'Receita e custo estimados', f: 0 },
  { label: 'Recargas e consumo', f: 1 },
  { label: 'Status de cada estação', f: 2 },
  { label: 'Relatórios para download', f: 2 },
];

const cta = contactHref({ perfil: 'empreendimento', interesse: 'eletrix-hub' });
const lead = 'Recargas, consumo, receita e o status de cada estação do seu empreendimento, em tempo real.';

/**
 * Painel de gestão. O desenho (aparelho, textos e destaques) vem pronto no HTML, no estado final: notebook aberto,
 * visão geral. As telas (lib/painel) são baixadas quando a seção se aproxima. Com movimento, a cena
 * lib/scroll/scenes-panel.ts abre a tampa e passa as telas com a rolagem; sem ele, os quatro itens trocam a tela.
 */
export function PanelSection() {
  const root = useRef<HTMLElement>(null);
  const screen = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = root.current, el = screen.current;
    if (!section || !el) return;
    const narrow = window.matchMedia('(max-width: 767px)');
    let render: (() => void) | undefined;
    let cancelled = false;
    const load = () => {
      io.disconnect();
      import('@/lib/painel/screens').then((m) => {
        if (cancelled) return;
        render = () => {
          el.innerHTML = m.renderScreen(narrow.matches ? 'tall' : 'wide', withBase('/brand/eletrix-logo-claro.svg'));
          section.dispatchEvent(new CustomEvent('painel:tela'));
        };
        render();
      }).catch(() => {});
    };
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) load(); }, { rootMargin: '150% 0px' });
    io.observe(section);
    const change = () => render?.();
    narrow.addEventListener('change', change);
    return () => { cancelled = true; io.disconnect(); narrow.removeEventListener('change', change); };
  }, []);

  /** Um item leva à sua tela: com a cena ligada, rolando até ela; sem ela, trocando a tela no lugar. */
  const go = (i: number) => {
    const section = root.current;
    if (!section) return;
    if ('vivo' in section.dataset) { section.dispatchEvent(new CustomEvent('painel:ir', { detail: i })); return; }
    section.dataset.fase = String(items[i].f);
    section.dataset.item = String(i);
    section.toggleAttribute('data-exportar', i === 3);
  };

  return (
    <section ref={root} id="painel" data-tone="dark" data-scene="painel" data-fase="0" data-item="0" suppressHydrationWarning aria-labelledby="painel-t" className="pn-secao anchor">
      <div className="pn-trilho">
        <div className="pn-palco container-x">
          <span aria-hidden="true" className="pn-fundo" />
          <div className="pn-cabeca">
            <div>
              <h2 id="painel-t" className="pn-titulo">Você acompanha tudo em um painel.</h2>
              <p className="pn-sub">{lead}</p>
            </div>
            <Button href={cta} size="lg" className="pn-cta">Quero esse painel no meu prédio</Button>
          </div>

          <div className="pn-aparelho" data-tilt-area>
            <span aria-hidden="true" className="pn-halo" />
            <div className="pn-inclina" data-tilt="3">
              <div className="pn-sobe">
                <div className="pn-tampa">
                  <div className="pn-moldura">
                    <span aria-hidden="true" className="pn-camera" />
                    <div className="pn-tela" role="img" aria-label="Painel de gestão da Eletrix, com dados ilustrativos: visão geral com mapa das estações, consumo e receita estimada; gráficos de recargas, consumo e horários; e lista das estações com o status de cada uma.">
                      <div ref={screen} aria-hidden="true" className="pn-conteudo">
                        <noscript><Picture name="painel-visao-geral" alt="" fill sizes="(min-width:768px) 940px, 100vw" position="50% 0" /></noscript>
                      </div>
                      <span aria-hidden="true" className="pn-apagada" />
                      <span aria-hidden="true" className="pn-reflexo" />
                    </div>
                  </div>
                </div>
                <div aria-hidden="true" className="pn-base" />
              </div>
            </div>
            <span aria-hidden="true" className="pn-chao" />
            {/* só enfeite para quem lê a tela: a descrição do painel já está acima */}
            <div aria-hidden="true" className="pn-fichas">
              {cards.map((c) => (
                <div key={c.label} className="pn-ficha" data-f={c.f} data-lado={c.side}>
                  <span className="pn-ficha-icone"><Icon name={c.icon} size={20} strokeWidth={1.9} /></span>
                  <span className="min-w-0">
                    <span className="pn-ficha-nome">{c.label}</span>
                    <span className="pn-ficha-valor tnum" data-count={c.value} data-decimals={c.decimals} data-prefix={c.prefix} data-suffix={c.suffix}>{c.shown}</span>
                    <span className="pn-ficha-nota">{c.note}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          <ol className="pn-itens">
            {items.map((it, i) => (
              <li key={it.label} data-i={i}>
                <button type="button" onClick={() => go(i)} className="pn-item">
                  <span aria-hidden="true" className="pn-barra"><span /></span>
                  <span className="pn-item-nome">{it.label}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <div className="pn-pe container-x">
        <p className="pn-sub-pe">{lead}</p>
        <Button href={cta} size="lg" className="pn-cta-pe w-full sm:w-auto">Quero esse painel no meu prédio</Button>
        <p className="pn-nota">Telas com dados ilustrativos. O painel é liberado ao responsável pelo empreendimento, mediante solicitação.</p>
      </div>
    </section>
  );
}
