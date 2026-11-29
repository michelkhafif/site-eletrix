'use client';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { MOTION, whenIdle } from '@/lib/motion';

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * O pouco de movimento que precisa de JavaScript, em um lugar só. Tudo é acréscimo: sem este código,
 * ou com movimento reduzido, a página aparece completa e parada (ver MOTION-SYSTEM.md).
 */
export function MotionProvider() {
  const pathname = usePathname();
  const firstPage = useRef(pathname);
  const navigated = useRef(false);

  // Troca de página dentro do site: o conteúdo novo surge em um dissolver curto. A primeira página aberta
  // nunca é animada, para não atrasar a pintura. (useLayoutEffect: antes de o navegador desenhar.)
  useLayoutEffect(() => {
    if (pathname !== firstPage.current) navigated.current = true;
    const main = document.getElementById('conteudo');
    if (!navigated.current || !main) return;
    main.classList.add('page-enter');
    const done = setTimeout(() => main.classList.remove('page-enter'), 360);
    return () => { clearTimeout(done); main.classList.remove('page-enter'); };
  }, [pathname]);

  // Logos das faixas rolantes: carregam um pouco depois que a página termina (sem disputar com a foto
  // principal), ou assim que a pessoa começa a rolar, para nenhum chegar em branco à tela.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const load = () => document.querySelectorAll<HTMLImageElement>('.marquee img[loading="lazy"]').forEach((i) => { i.loading = 'eager'; });
    const later = () => { timer = setTimeout(load, 2000); };
    if (document.readyState === 'complete') later();
    else window.addEventListener('load', later, { once: true });
    window.addEventListener('scroll', load, { once: true, passive: true });
    return () => { clearTimeout(timer); window.removeEventListener('load', later); window.removeEventListener('scroll', load); };
  }, [pathname]);

  // Revelações: títulos por máscara, fotos por recorte e listas em sequência. Só é escondido o que ainda
  // está abaixo da tela; o que já está visível nunca pisca.
  useEffect(() => whenIdle(() => {
    if (reducedMotion() || !('IntersectionObserver' in window)) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const targets = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal="title"],[data-reveal="media"],[data-reveal="seq"]'))
      .filter((el) => el.getBoundingClientRect().top > window.innerHeight * 0.92);
    targets.forEach((el) => el.classList.add('rv-wait'));
    const io = new IntersectionObserver((entries) => entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      io.unobserve(target);
      target.classList.add('rv-in');
      target.classList.remove('rv-wait');
      // depois de entrar, o elemento volta às transições normais (hover etc.)
      timers.push(setTimeout(() => target.classList.remove('rv-in'), MOTION.reveal + 900));
    // só começa quando o elemento já está claramente na tela (topo a cerca de 82% da altura)
    }), { rootMargin: '0px 0px -18% 0px' });
    targets.forEach((el) => io.observe(el));
    return () => { io.disconnect(); timers.forEach(clearTimeout); targets.forEach((el) => el.classList.remove('rv-wait', 'rv-in')); };
  }), [pathname]);

  // Fotos que ainda não chegaram: a cor predominante ocupa o lugar e a foto aparece por cima, sem salto.
  useEffect(() => whenIdle(() => {
    if (reducedMotion()) return;
    const pending = Array.from(document.querySelectorAll<HTMLImageElement>('img[data-color][loading="lazy"]')).filter((i) => !i.complete);
    const done = (e: Event) => {
      const img = e.currentTarget as HTMLImageElement;
      img.classList.replace('img-wait', 'img-in');
    };
    pending.forEach((img) => {
      const box = img.closest('picture')?.parentElement;
      if (box) box.style.backgroundColor = img.dataset.color!;
      img.classList.add('img-wait');
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    });
    return () => pending.forEach((img) => { img.removeEventListener('load', done); img.removeEventListener('error', done); img.classList.remove('img-wait', 'img-in'); });
  }), [pathname]);

  // Botões magnéticos: só os principais ([data-magnetic]) e só com mouse.
  useEffect(() => {
    if (reducedMotion() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let el: HTMLElement | null = null;
    let frame = 0, x = 0, y = 0;
    const release = () => { if (el) el.style.translate = ''; el = null; };
    const apply = () => {
      frame = 0;
      if (!el) return;
      const r = el.getBoundingClientRect();
      // centro de repouso: desconta o deslocamento atual
      const [tx = 0, ty = 0] = (el.style.translate || '').split(' ').map((v) => parseFloat(v) || 0);
      const pull = (d: number, size: number) => Math.max(-1, Math.min(1, d / (size / 2))) * MOTION.magnet;
      el.style.translate = `${pull(x - (r.left - tx + r.width / 2), r.width).toFixed(1)}px ${pull(y - (r.top - ty + r.height / 2), r.height).toFixed(1)}px`;
    };
    const move = (e: PointerEvent) => {
      const hit = (e.target as Element | null)?.closest?.<HTMLElement>('[data-magnetic]') ?? null;
      if (hit !== el) { release(); el = hit; }
      if (!el) return;
      x = e.clientX; y = e.clientY;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    document.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', release);
    return () => { cancelAnimationFrame(frame); release(); document.removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', release); };
  }, [pathname]);

  return null;
}
