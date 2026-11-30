'use client';
import { Icon } from '@/components/ui/Icon';

export const carouselButton =
  'grid h-11 w-11 shrink-0 place-items-center rounded-full border border-hair bg-card text-fg transition-[background-color,border-color,transform] duration-150 hover:border-brand-500 hover:bg-brand-500/20 active:scale-95';

type Props = {
  count: number;
  current: number;
  onPrev: () => void;
  onNext: () => void;
  onSelect: (i: number) => void;
  /** Nome do que está em cada posição, para o rótulo das bolinhas */
  names: string[];
  previousLabel: string;
  nextLabel: string;
  className?: string;
  children?: React.ReactNode;
  /** No celular, só as bolinhas (quem troca é o arraste); as setas ficam para o teclado e o leitor de tela */
  swipeOnly?: boolean;
};

/** Voltar e avançar, com as bolinhas entre eles: cinzas, e a da posição atual em azul. */
export function CarouselControls({ count, current, onPrev, onNext, onSelect, names, previousLabel, nextLabel, className = '', children, swipeOnly = false }: Props) {
  const arrow = swipeOnly ? `${carouselButton} max-md:sr-only max-md:focus-visible:not-sr-only max-md:focus-visible:!grid max-md:focus-visible:!h-11 max-md:focus-visible:!w-11` : carouselButton;
  return (
    <div className={`flex items-center justify-center gap-2 sm:gap-4 ${className}`}>
      <button type="button" className={arrow} onClick={onPrev} aria-label={previousLabel}><Icon name="arrowRight" size={19} className="rotate-180" /></button>
      <ul className={`dots items-center ${count > 8 ? 'hidden md:flex' : 'flex'}`}>
        {Array.from({ length: count }, (_, i) => (
          <li key={i}>
            <button type="button" onClick={() => onSelect(i)} aria-label={`Mostrar ${names[i]} (${i + 1} de ${count})`} aria-current={i === current || undefined} />
          </li>
        ))}
      </ul>
      {/* muitas posições em tela estreita: as bolinhas só informam (não há espaço para alvos de toque); quem troca são os botões e o arraste */}
      {count > 8 && (
        <span aria-hidden="true" className="dots dots-static flex items-center md:hidden">
          {Array.from({ length: count }, (_, i) => <i key={i} data-current={i === current || undefined} />)}
        </span>
      )}
      <button type="button" className={arrow} onClick={onNext} aria-label={nextLabel}><Icon name="arrowRight" size={19} /></button>
      {children}
    </div>
  );
}
