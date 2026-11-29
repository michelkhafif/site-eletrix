import Link from 'next/link';
import { Container, Section } from '@/components/ui/Section';
import { Button } from '@/components/ui/Button';
import { Picture } from '@/components/ui/Picture';
import { contactHref } from '@/data/services';

/** Textos conferidos com a página /adequacao-it-41/ e com o guia (Portaria CCB-003/970/2026). Sem preço. */
const items = [
  { image: 'it41-carregador', title: 'Carregador adequado', text: 'Circuito exclusivo, proteções e placas S.A.V.E. no ponto de recarga.', alt: 'Carregador azul Eletrix com caixa de proteção e placas S.A.V.E. dos dois lados' },
  { image: 'it41-quadro', title: 'Quadro de alimentação sinalizado', text: 'Placa fotoluminescente identifica o quadro da recarga.', alt: 'Quadro de distribuição com a placa "Quadro de Distribuição, recarga de veículos elétricos"' },
  { image: 'it41-pavimento', title: 'Botão de emergência do pavimento', text: 'Desliga todos os carregadores do andar de uma só vez.', alt: 'Botão vermelho de emergência na parede, com placa S.A.V.E., ao lado de um corredor' },
  { image: 'it41-individual', title: 'Botão de emergência individual por equipamento', text: 'Desligamento no próprio ponto de recarga.', alt: 'Caixa Eletrix com botão de emergência na lateral, ao lado de uma placa S.A.V.E.' },
];

export function It41Section() {
  return (
    <Section tone="paper" id="it-41" labelledBy="it41-t" className="anchor overflow-hidden">
      <Container>
        <div className="grid gap-7 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-16">
          <div className="max-w-2xl">
            <h2 id="it41-t" data-reveal="title" className="text-h2">Adequação à IT-41 do Corpo de Bombeiros.</h2>
            <p className="mt-4 text-lead text-fg-muted">A Instrução Técnica nº 41 do Corpo de Bombeiros de São Paulo define como a recarga de carros elétricos precisa ser instalada nos prédios para ser segura e regular. É a base para o AVCB.</p>
          </div>
          <div>
            <Button href={contactHref({ interesse: 'adequacao-it-41' })} size="lg" magnetic className="w-full sm:w-auto">Pedir orçamento da adequação</Button>
          </div>
        </div>
      </Container>

      {/* no celular, uma faixa que se arrasta para o lado; a partir de 1024 px, as quatro lado a lado */}
      <div data-scene="it41" className="rail container-x mt-10 lg:mt-12" tabIndex={0} role="group" aria-label="Quatro itens da adequação à IT-41">
        <ul className="rail-list">
          {items.map((i) => (
            <li key={i.image}>
              <figure className="it41-card h-full">
                <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-ink-800 shadow-lift">
                  <Picture name={i.image} alt={i.alt} fill sizes="(min-width:1024px) 285px, (min-width:640px) 44vw, 74vw" />
                </div>
                <figcaption className="mt-4">
                  <span className="block font-display text-[1.08rem] font-bold leading-snug text-fg">{i.title}</span>
                  <span className="mt-1 block text-[0.95rem] leading-snug text-fg-muted">{i.text}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>

      <Container>
        <div className="mt-8 flex flex-col gap-3 border-t border-hair pt-5 text-[0.9rem] text-fg-muted sm:flex-row sm:items-center sm:justify-between sm:gap-8">
          <p className="max-w-2xl">A interligação com o alarme de incêndio fica a cargo de cada empreendimento. A Eletrix deixa tudo pronto para ela.</p>
          <Link href="/adequacao-it-41/" className="inline-flex min-h-11 shrink-0 items-center font-semibold text-accent underline underline-offset-4 hover:no-underline">Entenda a adequação em detalhes</Link>
        </div>
      </Container>
    </Section>
  );
}
