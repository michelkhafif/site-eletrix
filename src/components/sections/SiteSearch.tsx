import { withBase } from '@/config/site';

/** Os principais destinos do site, com as palavras que as pessoas costumam procurar. */
const places = [
  { href: '/#solucoes', name: 'Qual é o seu caso?', words: 'soluções serviços morador síndico empresa' },
  { href: '/eletrix-hub/', name: 'Eletrix Hub', words: 'recarga tarifada prédio shopping comodato empresa' },
  { href: '/instalacao-carregador-residencial/', name: 'Instalação na vaga', words: 'morador residencial casa carregador visita' },
  { href: '/carregadores/', name: 'Carregadores', words: 'comprar preço weg intelbras livoltek' },
  { href: '/adequacao-it-41/', name: 'Adequação à IT-41', words: 'bombeiros norma avcb emergência' },
  { href: '/condominios/', name: 'Para condomínios', words: 'síndico laudo demanda infraestrutura' },
  { href: '/app/', name: 'App Eletrix', words: 'aplicativo baixar motorista pagar' },
  { href: '/#estacoes', name: 'Estações', words: 'mapa onde carregar cidades' },
  { href: '/parceiros/', name: 'Parceiros', words: 'clientes empresas logos' },
  { href: '/guias/', name: 'Central de dúvidas', words: 'lei custo energia potência perguntas' },
  { href: '/sobre/', name: 'Sobre a Eletrix', words: 'empresa história cnpj' },
  { href: '/contato/', name: 'Contato', words: 'falar whatsapp telefone e-mail orçamento' },
];

// Filtro em poucas linhas, sem componente no navegador (a 404 faz parte de todas as páginas e não pode pesar nelas).
// Escuta o documento: vale também quando a 404 aparece em uma navegação interna.
const script = `(function(){if(window.__busca404)return;window.__busca404=1;
var p=function(s){return s.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase()};
document.addEventListener('input',function(e){if(!e.target||e.target.id!=='busca-404')return;var t=p(e.target.value.trim()),n=0;
document.querySelectorAll('[data-busca]').forEach(function(li){var ok=!t||p(li.getAttribute('data-busca')).indexOf(t)>-1;li.hidden=!ok;if(ok)n++});
document.getElementById('busca-404-nada').hidden=n>0;document.getElementById('busca-404-total').textContent=t?n+' caminhos encontrados':''})})()`;

/** Busca da página 404: filtra os destinos enquanto a pessoa digita. Sem JavaScript, a lista aparece inteira. */
export function SiteSearch() {
  return (
    <div className="mt-14">
      <label htmlFor="busca-404" className="mb-2 block font-display text-lg font-bold text-white">O que você procurava?</label>
      <input id="busca-404" type="search" placeholder="Ex.: mapa, IT-41, condomínio" autoComplete="off" className="h-12 w-full max-w-md rounded-full border border-white/25 bg-white/[0.06] px-5 text-base text-white placeholder:text-muted-dark focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/40" />
      <p id="busca-404-total" aria-live="polite" className="sr-only" />
      <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {places.map((p) => (
          <li key={p.href} data-busca={`${p.name} ${p.words}`}>
            <a href={withBase(p.href)} className="card group flex min-h-14 items-center justify-between gap-3 px-5 py-3 transition hover:border-brand-500/60">
              <span className="font-display font-bold">{p.name}</span>
              <span aria-hidden="true" className="text-brand-400 transition group-hover:translate-x-0.5">→</span>
            </a>
          </li>
        ))}
      </ul>
      <p id="busca-404-nada" hidden className="mt-5 text-muted-dark">Nada com esse nome. Tente outra palavra ou <a href={withBase('/contato/')} className="text-brand-400 underline underline-offset-4">fale com a gente</a>.</p>
      <script dangerouslySetInnerHTML={{ __html: script }} />
    </div>
  );
}
