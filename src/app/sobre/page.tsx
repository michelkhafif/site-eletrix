import { pageMeta } from '@/lib/seo';
import { Prose } from '@/components/sections/Band';
import { RelatedLinks } from '@/components/sections/Blocks';
import { CTABand } from '@/components/sections/CTABand';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Button } from '@/components/ui/Button';
import { Counter } from '@/components/ui/Counter';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Picture } from '@/components/ui/Picture';
import { Container, Section, SectionHeader } from '@/components/ui/Section';
import { site } from '@/config/site';
import { wa } from '@/data/whatsapp';

const PATH = '/sobre/';
export const metadata = pageMeta(PATH);

const pillars = [
  { image: 'hub-recarga', position: '62% 40%', alt: 'Técnico conectando o plugue a uma estação de recarga Eletrix', title: 'Operação própria', text: 'Time técnico para manutenção e atendimento, com suporte 24 horas. Quem instala é quem cuida.' },
  { image: 'case-7', position: '50% 45%', alt: 'Carregador Eletrix com quadro de proteção identificado em parede de garagem', title: 'Segurança antes de tudo', text: 'Instalações dentro das normas do Corpo de Bombeiros e da ABNT, com ART, proteções e sinalização.' },
  { image: 'case-6', position: '50% 35%', alt: 'Totem numerado com carregador Eletrix instalado em garagem', title: 'Valor, não amarras', text: 'Bons negócios se sustentam pela entrega de valor, não por multas ou cláusulas leoninas. No Hub, o contrato pode ser rescindido a qualquer momento, sem multa.' },
];

const more: { icon: IconName; title: string; text: string }[] = [
  { icon: 'badge', title: 'Equipamentos de referência', text: 'WEG, Intelbras e Livoltek, 7,4 kW em corrente alternada, com 2 anos de garantia Eletrix nos modelos vendidos.' },
  { icon: 'search', title: 'Clareza', text: 'Preços públicos onde é possível, modelos explicados e prazos combinados. O cliente sabe o que está contratando.' },
  { icon: 'route', title: 'Um só parceiro', text: 'Do laudo de demanda à regularização na IT-41, do totem ao app. Contrate só o que precisar ou o pacote completo.' },
];

export default function AboutPage() {
  const a = site.contact.address;
  const stats = [...site.stats.map((s) => ({ label: s.label, node: <Counter value={s.value} prefix={s.prefix} suffix={s.suffix} /> })), { label: 'ano de fundação', node: <>{site.foundedYear}</> }];
  return (
    <>
      <section data-tone="dark" aria-labelledby="sobre-t" className="relative overflow-hidden pb-16 pt-[calc(var(--header-h)+32px)] md:pb-24 md:pt-[calc(var(--header-h)+52px)]">
        <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 h-[560px] w-[560px] rounded-full bg-brand-500/15 blur-[120px]" />
        <Container className="relative">
          <Breadcrumbs items={[{ name: 'Sobre', href: PATH }]} />
          <div className="mt-6 grid gap-5 lg:grid-cols-[1.35fr_0.65fr] lg:items-end lg:gap-14">
            <h1 id="sobre-t" className="text-h1 text-white">Carregando seu futuro, desde 2021.</h1>
            <p className="text-lead text-muted-dark">Operadora brasileira de recarga de veículos elétricos. Instalamos, operamos e damos suporte, do prédio corporativo à vaga do morador.</p>
          </div>
          {/* a foto de abertura: cinco estações lado a lado, com os números da rede apoiados nela */}
          <figure className="relative mt-8 aspect-[4/3] overflow-hidden rounded-3xl ring-1 ring-white/10 sm:aspect-[16/9] lg:mt-10 lg:aspect-[2.15/1]">
            <Picture name="sobre-garagem" alt="Garagem com cinco estações de recarga Eletrix lado a lado" priority fill sizes="(min-width:1240px) 1176px, 150vw" position="40% 60%" />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink-950/45 via-transparent to-transparent" />
          </figure>
          <h2 className="sr-only">A Eletrix em números</h2>
          <dl className="relative mx-3 -mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-white/10 shadow-lift ring-1 ring-white/10 sm:mx-6 md:grid-cols-5 lg:mx-10 lg:-mt-14">
            {stats.map((s, i) => (
              <div key={s.label} className={`flex flex-col-reverse justify-end bg-ink-900 px-5 py-5 md:py-6 ${i === stats.length - 1 ? 'col-span-2 md:col-span-1' : ''}`}>
                <dt className="mt-1.5 text-sm leading-snug text-muted-dark">{s.label}</dt>
                <dd className="whitespace-nowrap font-display text-[2rem] font-extrabold leading-none tracking-tight text-white lg:text-[2.5rem]">{s.node}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <Section tone="light" labelledBy="missao-t">
        <Container>
          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
            <div>
              <p className="eyebrow mb-4">Missão</p>
              <h2 id="missao-t" data-reveal="title" className="font-display text-[clamp(2rem,1.2rem+3vw,3.6rem)] font-extrabold leading-[1.08] tracking-tight">{site.mission}</h2>
            </div>
            <Prose className="lg:pt-10">
              <p>Recarga precisa fazer parte da rotina. O carro passa a maior parte do tempo parado no trabalho, no hotel, no shopping e na garagem de casa. É ali que a Eletrix está.</p>
              <p>Não disputamos o título de maior rede em número de pontos. Disputamos <strong>padrão, operação e confiança</strong>: ser a operadora que os melhores empreendimentos do país escolhem.</p>
            </Prose>
          </div>
        </Container>
      </Section>

      <Section tone="ink" id="jeito" labelledBy="jeito-t">
        <Container>
          <SectionHeader id="jeito-t" title="O que guia as decisões da Eletrix." />
          <ul data-reveal="seq" className="mt-10 grid gap-8 md:grid-cols-3 md:gap-6">
            {pillars.map((p) => (
              <li key={p.title}>
                <div className="relative aspect-[16/11] overflow-hidden rounded-2xl bg-ink-800 md:aspect-[4/5]">
                  <Picture name={p.image} alt={p.alt} fill position={p.position} sizes="(min-width:768px) 380px, 100vw" />
                </div>
                <h3 className="mt-5 font-display text-[1.35rem] font-bold text-white">{p.title}</h3>
                <p className="mt-2 text-fg-muted">{p.text}</p>
              </li>
            ))}
          </ul>
          <ul className="mt-12 grid gap-8 border-t border-hair pt-10 md:grid-cols-3 md:gap-6">
            {more.map((m) => (
              <li key={m.title} className="flex gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-500/10 text-brand-500 ring-1 ring-inset ring-brand-500/35"><Icon name={m.icon} size={22} /></span>
                <span>
                  <h3 className="font-display text-[1.08rem] font-bold text-white">{m.title}</h3>
                  <p className="mt-1 text-[0.95rem] text-fg-muted">{m.text}</p>
                </span>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <Section tone="brand" tight labelledBy="prova-t">
        <Container>
          <div className="flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between lg:gap-16">
            <h2 id="prova-t" data-reveal="title" className="text-h2 max-w-3xl">Até hoje, nenhuma estação foi desinstalada por falta de manutenção ou de suporte.</h2>
            <div className="shrink-0"><Button href="/parceiros/" variant="dark" size="lg" icon="arrowRight">Ver parceiros</Button></div>
          </div>
        </Container>
      </Section>

      <Section tone="paper" id="dados" labelledBy="dados-t" tight>
        <Container>
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <h2 id="dados-t" className="text-h2">Quem somos, formalmente.</h2>
            <dl className="grid gap-x-8 gap-y-0 sm:grid-cols-2">
              {[
                ['Razão social', site.legalName],
                ['CNPJ', site.cnpj],
                ['Fundação', String(site.foundedYear)],
                ['Comercial', site.contact.phoneCommercialDisplay],
                ['E-mail', site.contact.email],
                ['Endereço', `${a.street}, ${a.district}, ${a.city}/${a.state}, CEP ${a.zip}`],
              ].map(([k, v]) => (<div key={k} className="border-t border-hair py-4"><dt className="text-sm text-fg-muted">{k}</dt><dd className="font-medium [overflow-wrap:anywhere]">{v}</dd></div>))}
            </dl>
          </div>
        </Container>
      </Section>

      <Section tone="light" tight labelledBy="continue-t">
        <Container>
          <h2 id="continue-t" className="text-h2 mb-8">Conheça o que fazemos.</h2>
          <RelatedLinks items={[
            { href: '/#estacoes', kicker: 'Rede', title: 'Onde a Eletrix opera', text: 'Empreendimentos e mapa de estações.' },
            { href: '/imprensa/', kicker: 'Imprensa', title: 'Na imprensa', text: 'A Eletrix no Estadão.' },
          ]} />
        </Container>
      </Section>
      <CTABand title="Vamos conversar?" text="Conte o que o seu empreendimento ou condomínio precisa." whatsappMessage={wa.default} bg="aqwa-por-do-sol" />
    </>
  );
}
