'use client';
import { useId, useState } from 'react';
import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';

/** Os principais destinos do site, com as palavras que as pessoas costumam procurar. */
const places = [
  { href: '/#solucoes', name: 'Qual é o seu caso?', words: 'soluções serviços morador síndico empresa' },
  { href: '/#eletrix-hub', name: 'Eletrix Hub', words: 'recarga tarifada prédio shopping comodato empresa' },
  { href: '/instalacao-carregador-residencial/', name: 'Instalação na vaga', words: 'morador residencial casa carregador visita' },
  { href: '/carregadores/', name: 'Carregadores', words: 'comprar preço weg intelbras livoltek' },
  { href: '/adequacao-it-41/', name: 'Adequação à IT-41', words: 'bombeiros norma avcb emergência' },
  { href: '/condominios/', name: 'Para condomínios', words: 'síndico laudo demanda infraestrutura' },
  { href: '/#app', name: 'App Eletrix', words: 'aplicativo baixar motorista pagar' },
  { href: '/#estacoes', name: 'Estações', words: 'mapa onde carregar cidades' },
  { href: '/parceiros/', name: 'Parceiros', words: 'clientes empresas logos' },
  { href: '/guias/', name: 'Guias e dúvidas', words: 'lei custo energia potência perguntas' },
  { href: '/sobre/', name: 'Sobre a Eletrix', words: 'empresa história cnpj' },
  { href: '/contato/', name: 'Contato', words: 'falar whatsapp telefone e-mail orçamento' },
];

const plain = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Busca da página 404: filtra os destinos enquanto a pessoa digita. Sem JavaScript, a lista aparece inteira. */
export function SiteSearch() {
  const id = useId();
  const [term, setTerm] = useState('');
  const t = plain(term.trim());
  const found = t ? places.filter((p) => plain(`${p.name} ${p.words}`).includes(t)) : places;
  return (
    <div className="mt-14">
      <label htmlFor={id} className="mb-2 block font-display text-lg font-bold text-white">O que você procurava?</label>
      <div className="relative max-w-md">
        <Icon name="search" size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-brand-400" />
        <input id={id} type="search" value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Ex.: mapa, IT-41, condomínio" className="h-12 w-full rounded-full border border-white/25 bg-white/[0.06] pl-11 pr-4 text-base text-white placeholder:text-muted-dark focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/40" />
      </div>
      <p aria-live="polite" className="sr-only">{t ? `${found.length} caminhos encontrados` : ''}</p>
      {found.length ? (
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {found.map((p) => (
            <li key={p.href}>
              <Link href={p.href} className="card group flex min-h-14 items-center justify-between gap-3 px-5 py-3 transition hover:border-brand-500/60">
                <span className="font-display font-bold">{p.name}</span>
                <Icon name="arrowRight" size={18} className="shrink-0 text-brand-400 transition group-hover:translate-x-0.5" />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-5 text-muted-dark">Nada com esse nome. Tente outra palavra ou <Link href="/contato/" className="text-brand-400 underline underline-offset-4">fale com a gente</Link>.</p>
      )}
    </div>
  );
}
