'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { whatsappLink } from '@/config/site';
import { wa, waByPath } from '@/data/whatsapp';
import { Icon } from '@/components/ui/Icon';
import { WhatsAppGlyph } from '@/components/ui/WhatsAppGlyph';

const KEY = 'eletrix-wa-balao';

function dismissed() {
  try { return window.sessionStorage.getItem(KEY) === '1'; } catch { return false; }
}
function remember() {
  try { window.sessionStorage.setItem(KEY, '1'); } catch {}
}

/**
 * Botão flutuante do WhatsApp comercial com balão de fala, sempre visíveis em todas as páginas.
 * O balão só sai se a pessoa tocar no X (e continua fechado até o fim da visita). Para ocupar pouco espaço,
 * a frase quebra em duas linhas em telas menores que 1536 px. A mensagem muda conforme a página.
 */
export function WhatsAppFloat() {
  const pathname = usePathname() || '/';
  const msg = waByPath[pathname] ?? wa.default;
  const [bubble, setBubble] = useState(false);
  // decidido só no navegador, para quem já fechou não ver o balão piscar
  useEffect(() => setBubble(!dismissed()), []);

  return (
    <div className="wa-float fixed z-40 h-[58px] w-[58px]" style={{ right: 'calc(1rem + env(safe-area-inset-right))', bottom: 'calc(1rem + env(safe-area-inset-bottom))' }}>
      {/* o balão é posicionado por fora da caixa do botão: ao aparecer, nada na página se desloca */}
      {bubble && (
        <div className="wa-bubble absolute bottom-[7px] right-[68px] flex w-max items-center rounded-2xl bg-white py-1 pl-3.5 pr-0.5 shadow-[0_12px_32px_-8px_rgba(5,11,20,.35)] ring-1 ring-ink-900/10">
          <a href={whatsappLink(msg)} target="_blank" rel="noopener noreferrer" className="block max-w-[7.2rem] py-1.5 text-[0.82rem] font-semibold leading-tight text-ink-900 2xl:max-w-none 2xl:whitespace-nowrap 2xl:text-[0.95rem]">Como podemos ajudar?</a>
          <button type="button" onClick={() => { remember(); setBubble(false); }} aria-label="Fechar a mensagem" className="grid h-9 w-8 place-items-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 hover:text-ink-900">
            <Icon name="close" size={15} strokeWidth={2} />
          </button>
          <span aria-hidden="true" className="absolute -right-1.5 top-1/2 h-3 w-3 -translate-y-1/2 rotate-45 bg-white ring-1 ring-ink-900/10 [clip-path:polygon(0_0,100%_0,100%_100%)]" />
        </div>
      )}
      <a
        href={whatsappLink(msg)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Falar no WhatsApp com o comercial da Eletrix"
        className="wa-button grid h-[58px] w-[58px] shrink-0 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_10px_28px_-6px_rgba(5,11,20,.45),0_4px_14px_-4px_rgba(37,211,102,.55)] hover:bg-[#1FBF5B] focus-visible:!outline-offset-4"
      >
        <WhatsAppGlyph size={32} />
      </a>
    </div>
  );
}
