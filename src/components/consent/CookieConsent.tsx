'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { site } from '@/config/site';
import { onOpenPreferences, readConsent, saveConsent, type Choice } from '@/lib/consent';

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

/** Aviso de cookies na primeira visita e painel de preferências (também aberto pelo rodapé). */
export function CookieConsent() {
  const [banner, setBanner] = useState(false);
  const [choice, setChoice] = useState<Choice>(none);
  const bar = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  // aparece um instante depois de a página estar desenhada, sem disputar com a primeira pintura
  useEffect(() => {
    if (readConsent()) return;
    const timer = setTimeout(() => setBanner(!readConsent()), 900);
    return () => clearTimeout(timer);
  }, []);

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
    return () => {
      ro.disconnect();
      float?.removeAttribute('data-raised');
      float?.style.removeProperty('--consent-h');
      up?.removeAttribute('data-hidden');
      if (foot) foot.style.marginBottom = '';
    };
  }, [banner]);

  const openPanel = useCallback(() => {
    const d = panel.current;
    if (!d || d.open) return;
    opener.current = document.activeElement as HTMLElement | null;
    const saved = readConsent();
    setChoice(saved ? { analytics: saved.analytics, marketing: saved.marketing } : none);
    document.documentElement.style.overflow = 'hidden';
    d.showModal();
  }, []);
  useEffect(() => onOpenPreferences(openPanel), [openPanel]);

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
