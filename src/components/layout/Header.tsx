'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { Button } from '@/components/ui/Button';
import { Logo } from './Logo';
import { MobileMenu } from './MobileMenu';
import { scrollOnHome } from './anchor';
import { useActiveSection } from './useActiveSection';
import { Picture } from '@/components/ui/Picture';
import { profiles, type Profile } from '@/data/solutions';
import { dest, menu } from '@/data/destinations';
import { contactByPath, contactHref } from '@/data/services';
import { site } from '@/config/site';

/** Ordem do menu: Home · Soluções · App · Estações · Portfólio · Parceiros · Sobre. */
const beforeSolutions = [{ href: '/', label: 'Home' }];
const afterSolutions = [
  { href: dest.app, label: 'App' },
  { href: dest.estacoes, label: 'Estações' },
  { href: dest.portfolio, label: 'Portfólio' },
  { href: '/parceiros/', label: 'Parceiros' },
  { href: '/sobre/', label: 'Sobre' },
];

const profileOrder: Profile[] = ['morador', 'sindico', 'negocio'];

type Go = (href: string) => (e: React.MouseEvent) => void;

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
  const [mega, setMega] = useState(false);
  const [mobile, setMobile] = useState(false);
  const megaBtn = useRef<HTMLButtonElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const burger = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const section = useActiveSection(pathname);

  useEffect(() => {
    const on = () => setSolid(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => { setMega(false); setMobile(false); }, [pathname]);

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

  useEffect(() => {
    if (!mega) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { megaBtn.current?.focus(); setMega(false); } };
    const click = (e: MouseEvent) => { if (wrap.current && !wrap.current.contains(e.target as Node)) setMega(false); };
    document.addEventListener('keydown', key);
    document.addEventListener('mousedown', click);
    return () => { document.removeEventListener('keydown', key); document.removeEventListener('mousedown', click); };
  }, [mega]);

  // Hover abre e fecha o menu; um clique "fixa" o painel aberto (útil no toque e no teclado) e outro clique fecha.
  const [pinned, setPinned] = useState(false);
  const openHover = useCallback(() => { clearTimeout(closeTimer.current); setMega(true); }, []);
  const closeHover = useCallback(() => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setMega((open) => (pinned ? open : false)), 160);
  }, [pinned]);
  const onMegaClick = () => {
    if (!mega) { setMega(true); setPinned(true); }
    else if (!pinned) setPinned(true);
    else { setMega(false); setPinned(false); }
  };
  useEffect(() => { if (!mega) setPinned(false); }, [mega]);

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
  const go: Go = (href) => (e) => { setMobile(false); setMega(false); scrollOnHome(e, href, pathname); };
  const navLink = (l: { href: string; label: string }) => (
    <Link key={l.href} href={l.href} onClick={go(l.href)} aria-current={active(l.href) ? (l.href.includes('#') ? 'location' : 'page') : undefined}
      className="nav-item flex h-10 items-center whitespace-nowrap rounded-full px-1.5 text-[0.84rem] font-medium text-white/90 transition-colors duration-150 hover:bg-white/10 aria-[current]:text-brand-400 xl:px-3 xl:text-[0.92rem]">
      {l.label}
    </Link>
  );

  return (
    <>
      <div aria-hidden="true" className="safe-top" />
      <header
        data-top={solid || mega ? undefined : ''}
        className={`site-header fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,backdrop-filter] duration-300 ${
          // no celular o fundo é opaco (a mesma cor da área do relógio); no computador, vidro escuro
          solid || mega ? 'border-white/10 bg-ink-950 lg:bg-ink-950/90 lg:backdrop-blur-xl' : 'border-transparent'
        }`}
      >
        <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-brand-500 focus:px-4 focus:py-2 focus:font-semibold focus:text-ink-950">
          Pular para o conteúdo
        </a>
        <div className="container-x flex h-full items-center justify-between gap-2 xl:gap-5">
          <Logo height={20} onClick={go('/')} className="[&>img]:!h-[18px] sm:[&>img]:!h-5 lg:[&>img]:!h-[17px] xl:[&>img]:!h-[21px]" />

          <nav aria-label="Principal" className="hidden items-center lg:flex xl:gap-0.5">
            {beforeSolutions.map(navLink)}
            <div ref={wrap} className="relative" onMouseEnter={openHover} onMouseLeave={closeHover}>
              <button
                ref={megaBtn}
                type="button"
                aria-expanded={mega}
                aria-controls="mega-solucoes"
                onClick={onMegaClick}
                className={`flex h-10 items-center gap-1 whitespace-nowrap rounded-full px-1.5 text-[0.84rem] font-medium transition-colors duration-150 hover:bg-white/10 xl:gap-1.5 xl:px-3 xl:text-[0.92rem] ${mega ? 'bg-white/10 text-white' : 'text-white/90'}`}
              >
                Soluções <Icon name="chevronDown" size={14} className={`transition-transform duration-200 ${mega ? 'rotate-180' : ''}`} />
              </button>
              <div id="mega-solucoes" hidden={!mega} className="fixed left-1/2 top-[calc(var(--header-h)-4px)] w-[min(1180px,calc(100vw-2rem))] -translate-x-1/2 pt-3">
                {mega && <MegaPanel go={go} />}
              </div>
            </div>
            {afterSolutions.map(navLink)}
          </nav>

          <div className="hidden items-center gap-1 lg:flex xl:gap-2">
            <a href={site.app.download} target="_blank" rel="noopener" data-magnetic
              className="flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full border border-brand-400/60 bg-brand-500/15 px-2.5 text-[0.82rem] font-semibold text-white transition-colors duration-150 hover:border-brand-400 hover:bg-brand-500/30 xl:px-4 xl:text-sm">
              <Icon name="phoneApp" size={16} strokeWidth={1.9} className="hidden text-brand-400 min-[1100px]:block" /> Baixe o App
            </a>
            <Link href="/suporte/" aria-haspopup="dialog" className="flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full px-1.5 text-[0.82rem] font-medium text-white/85 transition-colors duration-150 hover:bg-white/10 hover:text-white xl:px-3 xl:text-sm">
              <Icon name="headset" size={17} className="hidden min-[1360px]:block" />Suporte
            </Link>
            <Button href={contact} size="sm" className="!px-3 !text-[0.82rem] xl:!px-4 xl:!text-sm">Fale com a Eletrix</Button>
          </div>

          <button
            ref={burger}
            type="button"
            className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-white active:scale-95 lg:hidden"
            aria-label="Abrir menu"
            aria-expanded={mobile}
            aria-controls="menu-mobile"
            onClick={() => setMobile(true)}
          >
            <Icon name="menu" size={22} />
          </button>
        </div>
      </header>
      <MobileMenu open={mobile} onDismiss={dismissMenu} onNavigate={go} before={beforeSolutions} after={afterSolutions} current={active} contact={contact} />
    </>
  );
}
