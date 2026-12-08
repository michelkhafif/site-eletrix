import Link from 'next/link';
import { Container, Section } from '@/components/ui/Section';
import { Icon } from '@/components/ui/Icon';
import { guideBySlug } from '@/data/guides';

/** Artigos de cada página de serviço: 4 a 5 links no fim da página. */
const byPath: Record<string, { subject: string; slugs: string[] }> = {
  '/eletrix-hub/': { subject: 'recarga em empreendimentos', slugs: ['recarga-em-shopping-e-estacionamento', 'carregador-para-empresa', 'taxa-de-ociosidade-na-recarga', 'qual-potencia-carregador-carro-eletrico', 'it-41-carregador-veicular'] },
  '/eletrix-rent/': { subject: 'locação de carregadores', slugs: ['carregador-em-hotel', 'regras-de-recarga-no-condominio', 'cobranca-energia-carregador-condominio', 'carregador-para-empresa'] },
  '/instalacao-carregador-residencial/': { subject: 'instalação na vaga', slugs: ['como-carregar-carro-eletrico-em-casa', 'como-instalar-carregador-em-condominio', 'quanto-custa-instalar-carregador-carro-eletrico', 'carregar-carro-eletrico-na-tomada-comum', 'lei-carregador-condominio-sao-paulo'] },
  '/carregadores/': { subject: 'carregadores', slugs: ['wallbox-o-que-e', 'carregador-portatil-ou-wallbox', 'qual-potencia-carregador-carro-eletrico', 'tipos-de-conector-carro-eletrico', 'carregar-carro-eletrico-na-chuva'] },
  '/laudo-de-demanda/': { subject: 'laudo de demanda', slugs: ['predio-aguenta-carregadores', 'assembleia-carregador-carro-eletrico', 'nbr-17019-o-que-e', 'it-41-carregador-veicular'] },
  '/infraestrutura-seca/': { subject: 'infraestrutura seca', slugs: ['como-instalar-carregador-em-condominio', 'predio-aguenta-carregadores', 'assembleia-carregador-carro-eletrico', 'lei-carregador-condominio-sao-paulo'] },
  '/controle-de-demanda/': { subject: 'controle de demanda', slugs: ['predio-aguenta-carregadores', 'quanto-tempo-leva-para-carregar', 'quanto-gasta-de-energia-por-mes', 'qual-potencia-carregador-carro-eletrico'] },
  '/adequacao-it-41/': { subject: 'a IT-41', slugs: ['it-41-carregador-veicular', 'sinalizacao-it-41-carregador', 'nbr-17019-o-que-e', 'modos-de-recarga-carro-eletrico', 'carregar-carro-eletrico-na-tomada-comum'] },
  '/troca-de-operador/': { subject: 'troca de operador', slugs: ['trocar-empresa-de-carregador', 'sinalizacao-it-41-carregador', 'regras-de-recarga-no-condominio', 'cobranca-energia-carregador-condominio'] },
  '/empresas/': { subject: 'recarga para empresas', slugs: ['carregador-para-empresa', 'recarga-em-shopping-e-estacionamento', 'carregador-em-hotel', 'trocar-empresa-de-carregador', 'taxa-de-ociosidade-na-recarga'] },
  '/condominios/': { subject: 'recarga em condomínios', slugs: ['como-instalar-carregador-em-condominio', 'assembleia-carregador-carro-eletrico', 'predio-aguenta-carregadores', 'regras-de-recarga-no-condominio', 'lei-carregador-condominio-sao-paulo'] },
  '/app/': { subject: 'a recarga pelo app', slugs: ['como-usar-um-eletroposto', 'quanto-custa-carregar-carro-eletrico', 'quanto-tempo-leva-para-carregar', 'tipos-de-conector-carro-eletrico', 'diferenca-recarga-ac-dc'] },
  '/white-label/': { subject: 'recarga com a sua marca', slugs: ['carregador-em-hotel', 'carregador-para-empresa', 'recarga-em-shopping-e-estacionamento', 'autonomia-do-carro-eletrico'] },
  '/suporte/': { subject: 'o uso das estações', slugs: ['como-usar-um-eletroposto', 'carregar-carro-eletrico-na-chuva', 'taxa-de-ociosidade-na-recarga', 'carro-eletrico-ou-gasolina-custo-por-km', 'carregar-hibrido-plug-in'] },
};

export function DuvidasSobre({ path }: { path: string }) {
  const cfg = byPath[path];
  if (!cfg) return null;
  return (
    <Section tone="paper" tight labelledBy="duvidas-sobre-t">
      <Container>
        <h2 id="duvidas-sobre-t" className="text-h3 max-w-2xl">Dúvidas sobre {cfg.subject}</h2>
        <ul className="mt-6 grid gap-x-10 gap-y-1 md:grid-cols-2">
          {cfg.slugs.map((slug) => {
            const g = guideBySlug(slug);
            return (
              <li key={slug}>
                <Link href={g.href} className="group flex min-h-12 items-center justify-between gap-4 border-b border-ink-900/10 py-2.5 font-medium text-ink-900 hover:text-accent">
                  <span>{g.title}</span>
                  <Icon name="arrowRight" size={16} className="shrink-0 text-accent transition group-hover:translate-x-0.5" />
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="mt-6"><Link href="/guias/" className="font-semibold text-accent underline underline-offset-4 hover:no-underline">Ver todas as dúvidas</Link></p>
      </Container>
    </Section>
  );
}
