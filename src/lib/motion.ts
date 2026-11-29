/**
 * Constantes do sistema de movimento usadas em JavaScript. As mesmas escalas existem como variáveis CSS
 * em globals.css (bloco "Sistema de movimento"). Documento: MOTION-SYSTEM.md.
 */
/**
 * Prepara efeitos que estão fora da primeira tela quando o navegador estiver livre, depois da primeira
 * pintura. Devolve a limpeza, que também desfaz o que o preparo criou.
 */
export function whenIdle(setup: () => void | (() => void)): () => void {
  let cleanup: void | (() => void);
  const run = () => { cleanup = setup(); };
  const idle = typeof window.requestIdleCallback === 'function';
  const id = idle ? window.requestIdleCallback(run, { timeout: 1200 }) : window.setTimeout(run, 300);
  return () => {
    if (idle) window.cancelIdleCallback(id);
    else window.clearTimeout(id);
    cleanup?.();
  };
}

export const MOTION = {
  /** microinteração: pressionar, trocar de cor */
  micro: 150,
  /** elementos de interface: menu, gaveta, painel */
  ui: 260,
  /** entrada de seção */
  reveal: 1050,
  /** intervalo dos carrosséis */
  carousel: 3000,
  /** deslocamento máximo de um botão magnético, em px */
  magnet: 5,
  easing: {
    /** entradas */
    out: 'cubic-bezier(0.23, 1, 0.32, 1)',
    /** peças que atravessam a tela sozinhas */
    inOut: 'cubic-bezier(0.65, 0, 0.35, 1)',
    /** resposta a um gesto */
    sheet: 'cubic-bezier(0.32, 0.72, 0, 1)',
  },
} as const;
