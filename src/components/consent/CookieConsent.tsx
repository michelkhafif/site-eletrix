'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon } from '@/components/ui/Icon';
import { site } from '@/config/site';
import { readConsent, saveConsent, type Choice } from '@/lib/consent';

// as regras moram aqui: só entram na página junto com o aviso
const style = `
.consent-bar {
  position: fixed; z-index: 45; left: max(0.75rem, env(safe-area-inset-left)); right: max(0.75rem, env(safe-area-inset-right)); bottom: calc(0.75rem + env(safe-area-inset-bottom));
  padding: 0.9rem; border-radius: 1.25rem; background: #0a1220; border: 1px solid rgba(255, 255, 255, 0.16); box-shadow: 0 24px 50px -18px rgba(2, 6, 12, 0.7);
  animation: consent-in 520ms var(--ease-spring) backwards;
}
@keyframes consent-in { from { opacity: 0; transform: translateY(24px); } }
@media (min-width: 640px) { .consent-bar { right: auto; max-width: 33rem; padding: 1.1rem; bottom: calc(1rem + env(safe-area-inset-bottom)); left: 1rem; } }
@media (prefers-reduced-motion: reduce) { .consent-bar { animation: none; } }
/* no celular, o botão do WhatsApp sobe para cima do aviso; o balão volta quando o aviso fechar */
.wa-float { transition: translate 460ms var(--ease-spring); }
@media (max-width: 767px) {
  /* menor enquanto o aviso está aberto, para cobrir o mínimo do que está acima */
  .wa-float[data-raised] { translate: 0 calc((var(--consent-h, 150px) - 0.5rem) * -1); scale: 0.82; transform-origin: 100% 100%; }
  .wa-float[data-raised] .wa-bubble { visibility: hidden; }
  /* na primeira tela da home, o botão erguido cairia sobre o link da IT-41: ele espera o link sair de vista */
  .wa-float[data-raised][data-aside] { visibility: hidden; }
}
/* chave liga/desliga do painel de preferências */
.switch { appearance: none; position: relative; width: 3rem; height: 1.75rem; flex-shrink: 0; border-radius: 999px; background: #64748b; cursor: pointer; transition: background-color 200ms ease; }
.switch::after { content: ''; position: absolute; left: 0.1875rem; top: 0.1875rem; width: 1.375rem; height: 1.375rem; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(5, 11, 20, 0.4); transition: transform 320ms var(--ease-spring); }
.switch:checked { background: #066a9b; }
.switch:checked::after { transform: translateX(1.25rem); }
`;

/** As três ações têm o mesmo tamanho e o mesmo estilo: recusar é tão fácil quanto aceitar. */
const action = 'inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-full border text-[0.82rem] font-semibold transition-colors duration-150 active:scale-[0.97] sm:text-sm';
const onDark = `${action} border-white/45 bg-white/[0.06] text-white hover:border-white hover:bg-white/15`;
const onLight = `${action} border-ink-900/30 bg-white text-ink-900 hover:border-ink-900 hover:bg-slate-100`;

const none: Choice = { analytics: false, marketing: false };
const all: Choice = { analytics: true, marketing: true };

const categories: { id: keyof Choice; title: string; text: string; active: boolean }[] = [
  { id: 'analytics', title: 'Análise e estatísticas', text: 'Google Analytics: ajuda a entender quais páginas são vistas e de onde vêm os contatos.', active: Boolean(site.analytics.ga4Id) },
  { id: 'marketing', title: 'Marketing', text: 'Meta Pixel: mede o resultado dos anúncios no Instagram e no Facebook.', active: Boolean(site.analytics.metaPixelId) },
];

/** Aviso de cookies na primeira visita e painel de preferências (`open` muda quando o rodapé o pede). */
export function CookieConsent({ open = 0 }: { open?: number }) {
  const [banner, setBanner] = useState(false);
  const [choice, setChoice] = useState<Choice>(none);
  const bar = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const pathname = usePathname();

  // a porta (ConsentGate) já esperou a página: aqui só se confere se falta a resposta
  useEffect(() => setBanner(!readConsent()), []);

  // enquanto o aviso está na tela: o botão do WhatsApp sobe a altura dele, o "voltar ao topo" some e o fim da
  // página ganha o mesmo espaço. Só os três elementos mudam: a página inteira não é recalculada.
  useEffect(() => {
    const el = bar.current;
    if (!banner || !el) return;
    const float = document.querySelector<HTMLElement>('.wa-float'), up = document.querySelector<HTMLElement>('.to-top'), foot = document.querySelector<HTMLElement>('footer');
    float?.setAttribute('data-raised', '');
    up?.setAttribute('data-hidden', '');
    const ro = new ResizeObserver(([entry]) => {
      // altura mais a folga de baixo: não depende da animação de entrada
      const height = Math.ceil((entry.borderBoxSize?.[0]?.blockSize ?? el.offsetHeight) + 16);
      float?.style.setProperty('--consent-h', `${height}px`);
      if (foot) foot.style.marginBottom = `${height}px`;
    });
    ro.observe(el);
    const ask = document.querySelector('.hero-ask');
    const io = ask ? new IntersectionObserver(([e]) => float?.toggleAttribute('data-aside', e.isIntersecting), { rootMargin: '-72px 0px 0px' }) : null;
    if (ask) io!.observe(ask);
    return () => {
      ro.disconnect();
      io?.disconnect();
      float?.removeAttribute('data-aside');
      float?.removeAttribute('data-raised');
      float?.style.removeProperty('--consent-h');
      up?.removeAttribute('data-hidden');
      if (foot) foot.style.marginBottom = '';
    };
  }, [banner, pathname]);

  const openPanel = useCallback(() => {
    const d = panel.current;
    if (!d || d.open) return;
    opener.current = document.activeElement as HTMLElement | null;
    const saved = readConsent();
    setChoice(saved ? { analytics: saved.analytics, marketing: saved.marketing } : none);
    document.documentElement.style.overflow = 'hidden';
    d.showModal();
  }, []);
  useEffect(() => { if (open) openPanel(); }, [open, openPanel]);

  const decide = (c: Choice) => {
    saveConsent(c);
    setBanner(false);
    if (panel.current?.open) panel.current.close();
  };
  const onClose = () => {
    document.documentElement.style.overflow = '';
    const el = opener.current;
    requestAnimationFrame(() => { if (el?.isConnected && el.getClientRects().length) el.focus({ preventScroll: true }); });
  };

  return (
    <>
      <style>{style}</style>
      {banner && (
        <div ref={bar} role="region" aria-label="Aviso de cookies" className="consent-bar">
          <p className="text-[0.84rem] leading-snug text-white/90 sm:text-[0.9rem]">
            Usamos o necessário para o site funcionar e, com a sua permissão, cookies de análise e de marketing.{' '}
            <Link href="/politica-de-privacidade/#cookies" prefetch={false} className="font-semibold text-brand-400 underline underline-offset-4 hover:no-underline">Política de privacidade</Link>
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2 sm:flex sm:shrink-0">
            <button type="button" className={`${onDark} px-1.5 sm:px-5`} onClick={() => decide(all)}>Aceitar todos</button>
            <button type="button" className={`${onDark} px-1.5 sm:px-5`} onClick={() => decide(none)}>Recusar</button>
            <button type="button" className={`${onDark} px-1.5 sm:px-5`} aria-haspopup="dialog" onClick={openPanel}>Personalizar</button>
          </div>
        </div>
      )}
      <dialog ref={panel} className="sheet" aria-labelledby="cookies-t" onClose={onClose} onClick={(e) => { if (e.target === panel.current) panel.current?.close(); }}>
        <div data-tone="light" className="rounded-t-3xl px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5 sm:rounded-3xl sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <h2 id="cookies-t" className="font-display text-2xl font-extrabold leading-tight text-ink-900">Preferências de cookies</h2>
            <button type="button" autoFocus onClick={() => panel.current?.close()} aria-label="Fechar sem mudar" className="-mr-1.5 -mt-1 grid h-11 w-11 shrink-0 place-items-center rounded-full bg-slate-100 text-ink-900 transition hover:bg-slate-200">
              <Icon name="close" size={20} />
            </button>
          </div>
          <ul className="mt-4 divide-y divide-hair border-y border-hair">
            <li className="flex items-start justify-between gap-4 py-3.5">
              <span>
                <span className="block font-display font-bold text-ink-900">Necessários</span>
                <span className="mt-0.5 block text-sm leading-snug text-fg-muted">Guardam esta escolha e o fechamento da mensagem do WhatsApp. Sem eles o aviso voltaria a cada página.</span>
              </span>
              <span className="shrink-0 pt-0.5 text-sm font-semibold text-ink-900">Sempre ativos</span>
            </li>
            {categories.map((c) => (
              <li key={c.id}>
                <label className="flex cursor-pointer items-start justify-between gap-4 py-3.5">
                  <span>
                    <span id={`cookies-${c.id}`} className="block font-display font-bold text-ink-900">{c.title}</span>
                    <span id={`cookies-${c.id}-d`} className="mt-0.5 block text-sm leading-snug text-fg-muted">{c.text}{!c.active && ' Hoje não está ativo neste site.'}</span>
                  </span>
                  <input type="checkbox" role="switch" className="switch mt-0.5" checked={choice[c.id]} aria-labelledby={`cookies-${c.id}`} aria-describedby={`cookies-${c.id}-d`}
                    onChange={(e) => setChoice((v) => ({ ...v, [c.id]: e.target.checked }))} />
                </label>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-fg-muted">
            Mude quando quiser em “Preferências de cookies”, no fim de qualquer página. Detalhes na <Link href="/politica-de-privacidade/#cookies" prefetch={false} onClick={() => panel.current?.close()} className="font-semibold text-accent underline underline-offset-4 hover:no-underline">Política de privacidade</Link>.
          </p>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            <button type="button" className={`${onLight} px-2`} onClick={() => decide(all)}>Aceitar todos</button>
            <button type="button" className={`${onLight} px-2`} onClick={() => decide(none)}>Recusar</button>
            <button type="button" className={`${onLight} px-2`} onClick={() => decide(choice)}>Salvar escolhas</button>
          </div>
        </div>
      </dialog>
    </>
  );
}
