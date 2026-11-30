'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { Button } from '@/components/ui/Button';
import { Logo } from './Logo';
import { menu, operations } from '@/data/destinations';
import type { MenuId, NavEntry, NavLink } from './nav';
import { profiles, type Profile } from '@/data/solutions';
import { site } from '@/config/site';

const profileOrder: Profile[] = ['morador', 'sindico', 'negocio'];
/** Quanto é preciso arrastar a gaveta para fechar. */
const SWIPE = 70;

type Props = {
  open: boolean;
  /** Fechar sem navegar (X, fresta, Esc, arraste): o foco volta ao botão do menu. */
  onDismiss: () => void;
  /** Clique em um link: fecha e navega. */
  onNavigate: (href: string) => (e: React.MouseEvent) => void;
  items: NavEntry[];
  current: (href: string) => boolean;
  contact: string;
};

/**
 * Menu do celular: gaveta que entra pela direita e ocupa 85% da largura. Os 15% restantes mostram o site
 * sob um véu, e tocar ali fecha. Fica sempre no HTML (para a saída ter animação), inerte quando fechado.
 */
export function MobileMenu({ open, onDismiss, onNavigate, items, current, contact }: Props) {
  const [expanded, setExpanded] = useState<Partial<Record<MenuId, boolean>>>({});
  const panel = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ x: number; y: number; id: number; on: boolean; dx: number } | null>(null);

  useEffect(() => {
    if (!open) return;
    const focus = requestAnimationFrame(() => closeButton.current?.focus({ preventScroll: true }));
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onDismiss();
      if (e.key !== 'Tab' || !panel.current) return;
      const nodes = Array.from(panel.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled])')).filter((n) => n.getClientRects().length);
      if (!nodes.length) return;
      const first = nodes[0], last = nodes[nodes.length - 1];
      const inside = panel.current.contains(document.activeElement);
      if (e.shiftKey && (document.activeElement === first || !inside)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (document.activeElement === last || !inside)) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', key);
    return () => { cancelAnimationFrame(focus); document.removeEventListener('keydown', key); };
  }, [open, onDismiss]);

  // arrastar para a direita também fecha (nunca é o único jeito)
  const down = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse') return;
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId, on: false, dx: 0 };
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current, el = panel.current;
    if (!d || !el || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (!d.on) {
      if (dx < 10 || dx < Math.abs(e.clientY - d.y)) return;
      d.on = true;
      el.setPointerCapture(e.pointerId);
      el.style.transition = 'none';
    }
    d.dx = Math.max(0, dx);
    el.style.transform = `translate3d(${d.dx}px,0,0)`;
  };
  const up = () => {
    const d = drag.current, el = panel.current;
    drag.current = null;
    if (!d?.on || !el) return;
    el.style.transition = '';
    el.style.transform = '';
    if (d.dx > SWIPE) onDismiss();
  };

  const row = 'flex min-h-[3.1rem] shrink-0 items-center border-b border-white/10 py-2 font-display text-[1.15rem] font-bold';
  const link = (l: NavLink) => (
    <Link key={l.href} href={l.href} onClick={onNavigate(l.href)} aria-current={current(l.href) ? 'page' : undefined}
      className={`${row} ${current(l.href) ? 'text-brand-400' : 'text-white'}`}>
      {l.label}
    </Link>
  );
  const sub = 'flex min-h-11 items-center justify-between gap-3 py-1 text-[0.97rem] leading-snug text-white/90 active:text-brand-400';
  const small = 'flex min-h-11 items-center justify-center gap-2 rounded-full px-3 text-sm font-semibold text-white';

  return (
    <div className="drawer lg:hidden" data-open={open} inert={!open}>
      <div className="drawer-scrim" aria-hidden="true" onClick={onDismiss} />
      <div id="menu-mobile" ref={panel} role="dialog" aria-modal="true" aria-label="Menu" data-tone="dark" className="drawer-panel"
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <div className="flex h-[72px] shrink-0 items-center justify-between gap-3 border-b border-white/10 px-5">
          <Logo height={18} onClick={onNavigate('/')} />
          <button ref={closeButton} type="button" onClick={onDismiss} aria-label="Fechar menu" className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-white active:scale-95 active:bg-white/10">
            <Icon name="close" size={22} />
          </button>
        </div>
        <nav aria-label="Menu móvel" className="flex flex-1 flex-col overflow-y-auto overscroll-contain px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          {items.map((n) => {
            if (!('menu' in n)) return link(n);
            const isOpen = Boolean(expanded[n.menu]);
            const lit = n.menu === 'operacoes' && operations.some((o) => current(o.href));
            return (
              <div key={n.menu} className="flex shrink-0 flex-col">
                <button type="button" aria-expanded={isOpen} aria-controls={`gaveta-${n.menu}`} onClick={() => setExpanded((v) => ({ ...v, [n.menu]: !v[n.menu] }))} className={`${row} justify-between text-left ${lit ? 'text-brand-400' : 'text-white'}`}>
                  {n.label} <Icon name="chevronDown" className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                <div id={`gaveta-${n.menu}`} hidden={!isOpen}>
                  {isOpen && n.menu === 'solucoes' && (
                    <div className="drawer-sub space-y-5 border-b border-white/10 py-4">
                      {profileOrder.map((p) => (
                        <div key={p}>
                          <p className="font-display text-sm font-bold text-brand-400">{profiles[p].title}</p>
                          <ul className="mt-1">
                            {menu[p].map((s) => (
                              <li key={s.id}>
                                <Link href={s.href} onClick={onNavigate(s.href)} className={sub}>
                                  {s.note ? (
                                    <span className="py-0.5">
                                      <span className="block font-semibold text-white">{s.name}</span>
                                      <span className="mt-0.5 block text-[0.8rem] leading-snug text-muted-dark">{s.note}</span>
                                    </span>
                                  ) : s.name}
                                  {s.step && <span className="shrink-0 text-xs text-muted-dark">{s.step}</span>}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                  {isOpen && n.menu === 'operacoes' && (
                    <ul className="drawer-sub border-b border-white/10 py-2">
                      {operations.map((o) => (
                        <li key={o.id}>
                          <Link href={o.href} onClick={onNavigate(o.href)} aria-current={current(o.href) ? 'location' : undefined} className={`${sub} !justify-start aria-[current]:text-brand-400`}>
                            <Icon name={o.icon} size={18} className="shrink-0 text-brand-400" />{o.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            );
          })}
          <div className="mt-auto pt-5">
            <div className="grid grid-cols-2 gap-2.5">
              <a href={site.app.download} target="_blank" rel="noopener" onClick={onDismiss} className={`${small} border border-brand-400/60 bg-brand-500/15 active:bg-brand-500/40`}>
                <Icon name="phoneApp" size={16} className="shrink-0 text-brand-400" /> Baixe o App
              </a>
              <Link href="/suporte/" aria-haspopup="dialog" onClick={onDismiss} className={`${small} border border-white/25 bg-white/5 active:bg-white/15`}>
                <Icon name="headset" size={16} className="shrink-0 text-brand-400" /> Suporte
              </Link>
            </div>
            <Button href={contact} size="sm" className="mt-2.5 !min-h-11 w-full" onClick={onDismiss}>Fale com a Eletrix</Button>
          </div>
        </nav>
      </div>
    </div>
  );
}
