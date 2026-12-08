'use client';
import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { Button } from '@/components/ui/Button';
import { Logo } from './Logo';
import { menu, menuProfiles, profileHref, submenus, type MenuItem } from '@/data/destinations';
import type { NavEntry, NavLink } from './nav';
import { profiles } from '@/data/solutions';
import { site } from '@/config/site';

type Props = {
  /** Clique em um link: navega (na própria home, rola até a seção). Quem fecha a gaveta é o script do menu. */
  onNavigate: (href: string) => (e: React.MouseEvent) => void;
  items: NavEntry[];
  current: (href: string) => boolean;
  itemCurrent: (item: MenuItem) => boolean;
  contact: string;
};

/**
 * Menu do celular: gaveta que entra pela direita e ocupa 85% da largura. Os 15% restantes mostram o site
 * sob um véu, e tocar ali fecha. Fica sempre no HTML, inerte quando fechado. Aqui só há o desenho: abrir, fechar,
 * arrastar, as sanfonas e o teclado são de lib/menuScript.ts, que vale antes de o React carregar. Por isso
 * data-open, inert, hidden e aria-expanded são valores fixos: o React os escreve uma vez e não volta a eles.
 */
export function MobileMenu({ onNavigate, items, current, itemCurrent, contact }: Props) {
  const row = 'flex min-h-[3.1rem] shrink-0 items-center border-b border-white/10 py-2 font-display text-[1.15rem] font-bold';
  const link = (l: NavLink) => (
    <Link key={l.href} href={l.href} onClick={onNavigate(l.href)} aria-current={current(l.href) ? 'page' : undefined}
      className={`${row} ${current(l.href) ? 'text-brand-400' : 'text-white'}`}>
      {l.label}
    </Link>
  );
  const sub = 'flex min-h-11 items-center justify-between gap-3 py-1 text-[0.97rem] leading-snug text-white/90 active:text-brand-400';
  const small = 'flex min-h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2 text-sm font-semibold text-white';

  return (
    <div className="drawer lg:hidden" data-open="false" inert suppressHydrationWarning>
      <div className="drawer-scrim" aria-hidden="true" data-menu-close />
      <div id="menu-mobile" role="dialog" aria-modal="true" aria-label="Menu" data-tone="dark" className="drawer-panel" suppressHydrationWarning>
        <div className="flex h-[72px] shrink-0 items-center justify-between gap-3 border-b border-white/10 px-5">
          <Logo height={18} onClick={onNavigate('/')} />
          <button type="button" data-menu-close aria-label="Fechar menu" className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-white active:scale-95 active:bg-white/10">
            <Icon name="close" size={22} />
          </button>
        </div>
        <nav aria-label="Menu móvel" className="flex flex-1 flex-col overflow-y-auto overscroll-contain px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          {items.map((n) => {
            if (!('menu' in n)) return link(n);
            const lit = n.menu !== 'solucoes' && submenus[n.menu].some(itemCurrent);
            return (
              <div key={n.menu} className="flex shrink-0 flex-col">
                <button type="button" data-menu-section aria-expanded="false" aria-controls={`gaveta-${n.menu}`} suppressHydrationWarning className={`group ${row} justify-between text-left ${lit ? 'text-brand-400' : 'text-white'}`}>
                  {n.label} <Icon name="chevronDown" className="transition-transform duration-300 group-aria-expanded:rotate-180" />
                </button>
                <div id={`gaveta-${n.menu}`} hidden suppressHydrationWarning>
                  {n.menu === 'solucoes' ? (
                    <div className="drawer-sub space-y-5 border-b border-white/10 py-4">
                      {menuProfiles.map((p) => (
                        <div key={p}>
                          <p className="font-display text-sm font-bold text-brand-400"><Link href={profileHref[p]} onClick={onNavigate(profileHref[p])} className="-my-1 inline-block py-1 active:underline">{profiles[p].title}</Link></p>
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
                  ) : (
                    <ul className="drawer-sub border-b border-white/10 py-2">
                      {submenus[n.menu].map((o) => (
                        <li key={o.id}>
                          <Link href={o.href} onClick={onNavigate(o.href)} aria-current={itemCurrent(o) ? 'location' : undefined} className={`${sub} !justify-start aria-[current]:text-brand-400`}>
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
              <a href={site.app.download} target="_blank" rel="noopener" className={`${small} border border-brand-400/60 bg-brand-500/15 active:bg-brand-500/40`}>
                <Icon name="phoneApp" size={16} className="shrink-0 text-brand-400" /> Baixe o App
              </a>
              <Link href="/suporte/" aria-haspopup="dialog" className={`${small} border border-white/25 bg-white/5 active:bg-white/15`}>
                <Icon name="headset" size={16} className="shrink-0 text-brand-400" /> Suporte
              </Link>
            </div>
            <Button href={contact} size="sm" className="mt-2.5 !min-h-11 w-full">Fale com a Eletrix</Button>
          </div>
        </nav>
      </div>
    </div>
  );
}
