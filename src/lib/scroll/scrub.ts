import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * Uma sequência ligada à rolagem. Os passos são montados primeiro e a linha do tempo é percorrida uma vez
 * (fim e começo), para que TODOS os itens já nasçam no estado inicial: com defasagem, o GSAP só aplicaria o
 * estado de cada item na vez dele, e ele daria um pulo na tela. Só depois a rolagem passa a comandar.
 */
export function scrubbed(trigger: ScrollTrigger.Vars, build: (timeline: gsap.core.Timeline) => void, defaults?: gsap.TweenVars) {
  const timeline = gsap.timeline({ paused: true, defaults });
  build(timeline);
  timeline.progress(1, true).progress(0, true);
  return ScrollTrigger.create({ ...trigger, animation: timeline });
}
