/**
 * Constantes do sistema de movimento usadas em JavaScript. As mesmas escalas existem como variáveis CSS
 * em globals.css (bloco "Sistema de movimento"). Documento: MOTION-SYSTEM.md.
 */
export const MOTION = {
  /** microinteração: pressionar, trocar de cor */
  micro: 150,
  /** elementos de interface: menu, gaveta, painel */
  ui: 260,
  /** entrada de seção */
  reveal: 750,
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
