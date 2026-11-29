import Link from 'next/link';
import { Container, Section } from '@/components/ui/Section';
import { Button } from '@/components/ui/Button';
import { Picture } from '@/components/ui/Picture';
import { Icon } from '@/components/ui/Icon';
import { contactHref } from '@/data/services';

const steps = [
  { title: 'Visita técnica gratuita', text: 'Medimos o caminho do quadro até a sua vaga.' },
  { title: 'Instalação', text: 'O carregador é ligado ao seu quadro ou medidor, com ART e proteções.' },
  { title: 'Pronto', text: 'A recarga entra na sua conta de luz.' },
];

const textLink = 'font-semibold text-accent underline underline-offset-4 hover:no-underline';

/** Vaga privativa: a instalação e a compra do carregador em uma seção só, curta. */
export function VagaSection() {
  return (
    <Section tone="paper" id="vaga" labelledBy="vaga-t" className="anchor">
      <Container>
        <div data-scene="cable" className="grid items-center gap-10 lg:grid-cols-[0.84fr_1.16fr] lg:gap-20">
          <figure className="relative mx-auto aspect-square w-full max-w-lg overflow-hidden rounded-3xl bg-ink-800 shadow-lift sm:aspect-[5/4] lg:aspect-[4/5] lg:max-w-none">
            <div className="vaga-photo absolute inset-0"><Picture name="vaga" alt="Carregador Eletrix preto, com anel de luz azul, caixa de proteção e placas S.A.V.E. em uma parede de garagem" fill sizes="(min-width:1024px) 480px, (min-width:640px) 512px, 100vw" position="50% 12%" /></div>
            {/* a garagem "acende" conforme o cabo chega à vaga */}
            <div aria-hidden="true" className="vaga-dim" />
          </figure>
          <div>
            <h2 id="vaga-t" data-reveal="title" className="text-h2">Carregue na sua vaga. Pague na sua conta de luz.</h2>
            {/* o cabo vai do quadro até a vaga, passando pelas três etapas */}
            <div className="vaga-flow relative mt-9">
              <span aria-hidden="true" className="cable"><span className="cable-fill" /><span className="cable-tip"><i /></span></span>
              <p aria-hidden="true" className="relative flex items-center gap-5 pb-6 text-sm font-semibold text-fg-muted">
                <span className="cable-node"><Icon name="zap" size={19} /></span>Seu quadro
              </p>
              <ol>
                {steps.map((s, i) => (
                  <li key={s.title} className="relative flex gap-5 pb-7">
                    <span aria-hidden="true" className="vaga-stop"><span className="vaga-on" /><span className="relative">{i + 1}</span></span>
                    <span className="pt-0.5">
                      <span className="block font-display text-[1.2rem] font-bold leading-snug text-fg">{s.title}</span>
                      <span className="mt-0.5 block text-fg-muted">{s.text}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <p aria-hidden="true" className="relative flex items-center gap-5 text-sm font-semibold text-fg-muted">
                <span className="cable-node cable-plug"><Icon name="plug" size={19} /></span>Sua vaga
              </p>
            </div>
            <div className="mt-9 border-t border-hair pt-7">
              <p className="font-display text-[1.05rem] font-bold text-fg">Carregador a partir de <span className="tnum whitespace-nowrap text-[1.9rem] font-extrabold tracking-tight">R$ 2.799</span></p>
              <p className="mt-1.5 max-w-xl text-[0.97rem] text-fg-muted">WEG, Intelbras ou Livoltek, com 2 anos de garantia Eletrix.</p>
              <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-4">
                <Button href={contactHref({ interesse: 'instalacao-vaga' })} size="lg" magnetic className="w-full sm:w-auto">Agendar visita</Button>
                <p className="flex flex-wrap gap-x-5 text-[0.97rem]">
                  <Link href="/instalacao-carregador-residencial/" className={`${textLink} inline-flex min-h-11 items-center`}>Detalhes da instalação</Link>
                  <Link href="/carregadores/" className={`${textLink} inline-flex min-h-11 items-center`}>Ver os carregadores</Link>
                </p>
              </div>
              <p className="mt-5 max-w-xl text-[0.82rem] leading-snug text-fg-muted">Preço do equipamento, sujeito à disponibilidade em estoque. Instalação, infraestrutura elétrica, proteções e ART são orçadas à parte, conforme o local.</p>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
