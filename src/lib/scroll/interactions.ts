/** Reações ao cursor (só com mouse) e a faixa de parceiros que acelera com a rolagem. */
import { gsap } from 'gsap';
import type { Scene } from './types';

/**
 * [data-spot]: uma luz azul acompanha o mouse sobre cartões escuros.
 * [data-tilt]: a peça se inclina de leve na direção do cursor (dentro de [data-tilt-area], se houver).
 */
export function cursor(): () => void {
  const undo: (() => void)[] = [];
  let frame = 0;
  let spot: HTMLElement | null = null;
  let x = 0, y = 0;
  const paint = () => {
    frame = 0;
    if (!spot) return;
    const r = spot.getBoundingClientRect();
    spot.style.setProperty('--mx', `${(x - r.left).toFixed(0)}px`);
    spot.style.setProperty('--my', `${(y - r.top).toFixed(0)}px`);
  };
  const move = (e: PointerEvent) => {
    spot = (e.target as Element | null)?.closest?.<HTMLElement>('[data-spot]') ?? null;
    if (!spot) return;
    x = e.clientX; y = e.clientY;
    if (!frame) frame = requestAnimationFrame(paint);
  };
  document.addEventListener('pointermove', move, { passive: true });
  undo.push(() => { cancelAnimationFrame(frame); document.removeEventListener('pointermove', move); });

  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((el) => {
    const area = el.closest<HTMLElement>('[data-tilt-area]') ?? el.parentElement!;
    const max = Number(el.dataset.tilt) || 6;
    gsap.set(el, { transformPerspective: 1100 });
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3.out' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3.out' });
    const tilt = (e: PointerEvent) => {
      const r = area.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 2 * max);
      rx((0.5 - (e.clientY - r.top) / r.height) * 2 * max);
    };
    const rest = () => { rx(0); ry(0); };
    area.addEventListener('pointermove', tilt, { passive: true });
    area.addEventListener('pointerleave', rest);
    undo.push(() => { area.removeEventListener('pointermove', tilt); area.removeEventListener('pointerleave', rest); gsap.set(el, { clearProps: 'transform' }); });
  });
  return () => undo.forEach((f) => f());
}

/** A faixa de parceiros nunca para; rolando a página, ela ganha velocidade e volta ao ritmo normal. */
export const marquee: Scene = (el) => {
  const track = el.querySelector<HTMLElement>('.marquee-track');
  if (!track) return;
  let rate = 1, boost = 0, frame = 0, lastY = window.scrollY, lastT = performance.now(), visible = true;
  let animation: Animation | undefined;
  const tick = () => {
    boost *= 0.92;
    rate += (1 + boost - rate) * 0.12;
    animation ??= track.getAnimations()[0];
    if (animation) animation.playbackRate = rate;
    frame = Math.abs(rate - 1) > 0.02 || boost > 0.02 ? requestAnimationFrame(tick) : 0;
    if (!frame && animation) animation.playbackRate = 1;
  };
  const scroll = () => {
    const now = performance.now(), y = window.scrollY;
    const speed = Math.abs(y - lastY) / Math.max(16, now - lastT);
    lastY = y; lastT = now;
    if (!visible) return;
    boost = Math.min(5, Math.max(boost, speed * 2.2));
    if (!frame) frame = requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
  io.observe(el);
  window.addEventListener('scroll', scroll, { passive: true });
  return () => { cancelAnimationFrame(frame); io.disconnect(); window.removeEventListener('scroll', scroll); if (animation) animation.playbackRate = 1; };
};
