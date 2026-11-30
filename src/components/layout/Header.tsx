'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { Button } from '@/components/ui/Button';
import { Logo } from './Logo';
import { MobileMenu } from './MobileMenu';
import type { MenuId, NavEntry, NavLink, NavMenu } from './nav';
import { scrollOnHome } from './anchor';
import { useActiveSection } from './useActiveSection';
import { Picture } from '@/components/ui/Picture';
import { profiles, type Profile } from '@/data/solutions';
import { dest, menu, operations } from '@/data/destinations';
import { contactByPath, contactHref } from '@/data/services';
import { site } from '@/config/site';

/** Ordem do menu: Home · Soluções · App · Operações · Parceiros · Sobre. */
const navigation: NavEntry[] = [
  { href: '/', label: 'Home' },
  { menu: 'solucoes', label: 'Soluções' },
  { href: dest.app, label: 'App' },
  { menu: 'operacoes', label: 'Operações' },
  { href: '/parceiros/', label: 'Parceiros' },
  { href: '/sobre/', label: 'Sobre' },
];

const profileOrder: Profile[] = ['morador', 'sindico', 'negocio'];

type Go = (href: string) => (e: React.MouseEvent) => void;

/** Menu pequeno de "Operações": mapa e prédios. */
function OperationsPanel({ go, current }: { go: Go; current: (href: string) => boolean }) {
  return (
    <ul className="mega-panel w-[19rem] overflow-hidden rounded-2xl border border-white bg-ink-900 p-2 shadow-lift">
      {operations.map((o, i) => (
        <li key={o.id} className="mega-col" style={{ ['--i' as string]: i }}>
          <Link href={o.href} onClick={go(o.href)} aria-current={current(o.href) ? 'location' : undefined} className="group flex items-start gap-3 rounded-xl p-2.5 transition-colors duration-150 hover:bg-white/[0.06] aria-[current]:bg-white/[0.06]">
            <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-500/10 text-brand-400 transition-colors duration-150 group-hover:bg-brand-500 group-hover:text-ink-950">
              <Icon name={o.icon} size={18} />
            </span>
            <span>
              <span className="block text-[0.95rem] font-semibold leading-snug text-white group-aria-[current]:text-brand-400">{o.name}</span>
              <span className="mt-0.5 block text-[0.82rem] leading-snug text-muted-dark">{o.tagline}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function MegaPanel({ go }: { go: Go }) {
  return (
    <div className="mega-panel grid gap-0 divide-x divide-white overflow-hidden rounded-2xl border border-white bg-ink-900 shadow-lift lg:grid-cols-3 xl:grid-cols-[1fr_1fr_1fr_0.9fr]">
      {profileOrder.map((p, i) => (
        <div key={p} className="mega-col bg-ink-900 p-5 xl:p-6" style={{ ['--i' as string]: i }}>
          <p className="text-sm font-semibold text-brand-400">{profiles[p].title}</p>
          <p className="mb-3 mt-1 text-sm leading-snug text-muted-dark lg:min-h-10">{profiles[p].question}</p>
          <ul className="space-y-0.5">
            {menu[p].map((s) => (
              <li key={s.id}>
                <Link href={s.href} onClick={go(s.href)} className="group flex items-start gap-3 rounded-xl p-2.5 transition-colors duration-150 hover:bg-white/[0.06]">
                  <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-500/10 text-brand-400 transition-colors duration-150 group-hover:bg-brand-500 group-hover:text-ink-950">
                    <Icon name={s.icon} size={17} />
                  </span>
                  <span>
                    {s.step && <span className="block text-xs font-semibold text-brand-400">{s.step}</span>}
                    <span className="block text-[0.95rem] font-semibold leading-snug text-white">{s.name}</span>
                    <span className="mt-0.5 block text-[0.82rem] leading-snug text-muted-dark">{s.tagline}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <Link href={dest.hub} onClick={go(dest.hub)} className="mega-col group relative hidden min-h-[280px] overflow-hidden bg-ink-950 xl:block" style={{ ['--i' as string]: 3 }}>
        <div className="absolute inset-0"><Picture name="totem-orelhao" alt="" sizes="320px" fill position="50% 30%" className="opacity-70 transition duration-500 ease-out group-hover:scale-[1.04] group-hover:opacity-85" /></div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-6">
          <p className="text-sm font-semibold text-brand-400">Em destaque</p>
          <p className="mt-1 font-display text-xl font-bold text-white">Eletrix Hub</p>
          <p className="mt-1 text-sm text-muted-dark">Para prédios corporativos e shoppings.</p>
          <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-400">Conhecer <Icon name="arrowRight" size={16} className="transition-transform duration-200 group-hover:translate-x-1" /></span>
        </div>
      </Link>
    </div>
  );
}

export function Header() {
  const pathname = usePathname();
  const [solid, setSolid] = useState(false);
  /** Qual menu suspenso está aberto (um por vez) e se foi fixado por um clique. */
  const [open, setOpen] = useState<{ id: MenuId; pinned: boolean } | null>(null);
  const [mobile, setMobile] = useState(false);
  const wraps = useRef<Partial<Record<MenuId, HTMLDivElement | null>>>({});
  const burger = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const section = useActiveSection(pathname);

  useEffect(() => {
    const on = () => setSolid(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => { setOpen(null); setMobile(false); }, [pathname]);

  const openMobile = useCallback(() => {
    // com o teclado aberto (formulário), o campo solta o foco para a gaveta ocupar a tela inteira
    (document.activeElement as HTMLElement | null)?.blur?.();
    setMobile(true);
  }, []);
  // pedido feito antes de a página assumir (script em layout.tsx): é atendido agora. Vem depois do efeito acima,
  // que fecha os menus ao entrar na página.
  useEffect(() => {
    const w = window as Window & { eletrixMenuReady?: boolean; eletrixMenuAsked?: boolean };
    w.eletrixMenuReady = true;
    document.documentElement.classList.remove('menu-asked');
    if (w.eletrixMenuAsked) { w.eletrixMenuAsked = false; setMobile(true); }
  }, []);
  // No toque, o menu abre quando o dedo sai da tela, sem depender do "clique" que o navegador sintetiza depois
  // (no iPhone ele pode se perder quando o teclado fecha e a página se acomoda).
  const touch = useRef<{ x: number; y: number } | null>(null);
  const touchStart = (e: React.TouchEvent) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; };
  const touchEnd = (e: React.TouchEvent) => {
    const from = touch.current, to = e.changedTouches[0];
    touch.current = null;
    if (!from || !to || Math.hypot(to.clientX - from.x, to.clientY - from.y) > 12) return;
    if (e.cancelable) e.preventDefault(); // sem o clique sintetizado, que cairia sobre a gaveta já aberta
    openMobile();
  };

  useEffect(() => {
    document.body.style.overflow = mobile ? 'hidden' : '';
    // com o menu aberto, elementos flutuantes (WhatsApp) saem da frente
    document.documentElement.toggleAttribute('data-menu-open', mobile);
    return () => { document.body.style.overflow = ''; document.documentElement.removeAttribute('data-menu-open'); };
  }, [mobile]);

  // a gaveta só existe abaixo de 1024 px: se a janela crescer, fecha e solta a rolagem
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 1024px)');
    const on = () => wide.matches && setMobile(false);
    wide.addEventListener('change', on);
    return () => wide.removeEventListener('change', on);
  }, []);

  const openId = open?.id;
  useEffect(() => {
    if (!openId) return;
    const box = wraps.current[openId];
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { box?.querySelector('button')?.focus(); setOpen(null); } };
    const click = (e: MouseEvent) => { if (box && !box.contains(e.target as Node)) setOpen(null); };
    document.addEventListener('keydown', key);
    document.addEventListener('mousedown', click);
    return () => { document.removeEventListener('keydown', key); document.removeEventListener('mousedown', click); };
  }, [openId]);

  // Hover abre e fecha; um clique "fixa" o painel aberto (útil no toque e no teclado) e outro clique fecha.
  const openHover = useCallback((id: MenuId) => {
    clearTimeout(closeTimer.current);
    setOpen((o) => (o?.id === id ? o : { id, pinned: false }));
  }, []);
  const closeHover = useCallback((id: MenuId) => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen((o) => (o?.id === id && !o.pinned ? null : o)), 160);
  }, []);
  const toggle = (id: MenuId) => setOpen((o) => (o?.id !== id ? { id, pinned: true } : o.pinned ? null : { id, pinned: true }));

  const dismissMenu = useCallback(() => {
    setMobile(false);
    requestAnimationFrame(() => burger.current?.focus({ preventScroll: true }));
  }, []);

  /** Item aceso no menu: na home, a seção que está na tela; nas outras páginas, a própria página. */
  const active = (href: string) => {
    if (pathname === '/') return href === '/' ? section === null : href === `/#${section}`;
    return href !== '/' && !href.includes('#') && pathname.startsWith(href);
  };
  const contact = contactHref(contactByPath[pathname]);
  const go: Go = (href) => (e) => { setMobile(false); setOpen(null); scrollOnHome(e, href, pathname); };
  const item = 'nav-item flex h-10 items-center whitespace-nowrap rounded-full px-2.5 text-[0.88rem] font-medium transition-colors duration-150 hover:bg-white/10 xl:px-3.5 xl:text-[0.95rem]';
  const navLink = (l: NavLink) => (
    <Link key={l.href} href={l.href} onClick={go(l.href)} aria-current={active(l.href) ? (l.href.includes('#') ? 'location' : 'page') : undefined}
      className={`${item} text-white/90 aria-[current]:text-brand-400`}>
      {l.label}
    </Link>
  );
  const navMenu = (m: NavMenu) => {
    const isOpen = open?.id === m.menu;
    const lit = m.menu === 'operacoes' && operations.some((o) => active(o.href));
    return (
      <div key={m.menu} ref={(el) => { wraps.current[m.menu] = el; }} className="relative" onMouseEnter={() => openHover(m.menu)} onMouseLeave={() => closeHover(m.menu)}
        onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) setOpen((o) => (o?.id === m.menu ? null : o)); }}>
        <button type="button" aria-expanded={isOpen} aria-controls={`menu-${m.menu}`} onClick={() => toggle(m.menu)} data-lit={lit || undefined}
          className={`${item} gap-1 xl:gap-1.5 ${isOpen ? 'bg-white/10 text-white' : 'text-white/90 data-[lit]:text-brand-400'}`}>
          {m.label} <Icon name="chevronDown" size={14} className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </button>
        {m.menu === 'solucoes' ? (
          <div id="menu-solucoes" hidden={!isOpen} className="fixed left-1/2 top-[calc(var(--header-h)-4px)] w-[min(1180px,calc(100vw-2rem))] -translate-x-1/2 pt-3">
            {isOpen && <MegaPanel go={go} />}
          </div>
        ) : (
          <div id="menu-operacoes" hidden={!isOpen} className="absolute left-1/2 top-full -translate-x-1/2 pt-[19px]">
            {isOpen && <OperationsPanel go={go} current={active} />}
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <div aria-hidden="true" className="safe-top" />
      <header
        data-top={solid || open ? undefined : ''}
        className={`site-header fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-300 ${
          // no celular o fundo é opaco (a mesma cor da área do relógio); no computador, quase opaco. Sem desfoque:
          // ele obrigava o navegador a refiltrar o topo a cada quadro das cenas que passam por baixo
          solid || open ? 'border-white/10 bg-ink-950 lg:bg-ink-950/[0.97]' : 'border-transparent'
        }`}
      >
        <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-brand-500 focus:px-4 focus:py-2 focus:font-semibold focus:text-ink-950">
          Pular para o conteúdo
        </a>
        <div className="container-x flex h-full items-center justify-between gap-2 xl:gap-5">
          <Logo height={20} onClick={go('/')} className="[&>img]:!h-[18px] sm:[&>img]:!h-5 lg:[&>img]:!h-[17px] xl:[&>img]:!h-[21px]" />

          <nav aria-label="Principal" className="hidden items-center lg:flex xl:gap-1">
            {navigation.map((n) => ('menu' in n ? navMenu(n) : navLink(n)))}
          </nav>

          <div className="hidden items-center gap-2 lg:flex xl:gap-2.5">
            <a href={site.app.downloadDesktop} target="_blank" rel="noopener" data-magnetic
              className="flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full border border-brand-400/60 bg-brand-500/15 px-3 text-[0.86rem] font-semibold text-white transition-colors duration-150 hover:border-brand-400 hover:bg-brand-500/30 xl:px-4 xl:text-sm">
              <Icon name="phoneApp" size={16} strokeWidth={1.9} className="text-brand-400" /> Baixe o App
            </a>
            <Button href={contact} size="sm" className="!px-3.5 !text-[0.86rem] xl:!px-5 xl:!text-sm">Fale com a Eletrix</Button>
          </div>

          <button
            ref={burger}
            type="button"
            data-menu-button
            className="grid h-11 w-11 touch-manipulation place-items-center rounded-full border border-white/15 text-white active:scale-95 lg:hidden"
            aria-label="Abrir menu"
            aria-expanded={mobile}
            aria-controls="menu-mobile"
            onClick={openMobile}
            onTouchStart={touchStart}
            onTouchEnd={touchEnd}
          >
            <Icon name="menu" size={22} />
          </button>
        </div>
      </header>
      <MobileMenu open={mobile} onDismiss={dismissMenu} onNavigate={go} items={navigation} current={active} contact={contact} />
    </>
  );
}
