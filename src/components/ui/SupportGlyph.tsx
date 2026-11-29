/**
 * Atendente com fone e microfone: o sinal de "suporte". Um fone sozinho, pequeno, lê como telefone;
 * com a pessoa junto, fica claro que é atendimento. Mesmo traço dos demais ícones.
 */
export function SupportGlyph({ size = 24, strokeWidth = 1.7, className }: { size?: number; strokeWidth?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" className={className}>
      {/* arco do fone e as duas conchas */}
      <path d="M5.5 10V9a6.5 6.5 0 0 1 13 0v1" />
      <rect x="3.6" y="9.2" width="3" height="4.8" rx="1.4" fill="currentColor" />
      <rect x="17.4" y="9.2" width="3" height="4.8" rx="1.4" fill="currentColor" />
      {/* rosto, haste do microfone e ombros */}
      <path d="M8.6 9.4a3.4 3.4 0 0 1 6.8 0v1.2a3.4 3.4 0 0 1-6.8 0Z" />
      <path d="M18.9 14c0 1.9-1.8 2.9-4.4 2.9" />
      <circle cx="13.4" cy="16.9" r="1.05" fill="currentColor" />
      <path d="M4.8 21.5c.8-2.2 3.4-3.2 7.2-3.2s6.4 1 7.2 3.2" />
    </svg>
  );
}
