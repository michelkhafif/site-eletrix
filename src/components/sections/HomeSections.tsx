import Link from 'next/link';
import { Container, Section, SectionHeader } from '@/components/ui/Section';
import { Button } from '@/components/ui/Button';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Picture } from '@/components/ui/Picture';
import { StoreBadges } from '@/components/ui/StoreBadges';
import { AppCarousel } from './AppCarousel';
import { StationsMap } from './StationsMap';
import { SiteLink } from '@/components/layout/SiteLink';
import { WhatsAppGlyph } from '@/components/ui/WhatsAppGlyph';
import { CheckList } from './Blocks';
import { JsonLd } from '@/components/seo/JsonLd';
import { faqLd } from '@/lib/jsonld';
import { journey, profiles, type Profile } from '@/data/solutions';
import { menu } from '@/data/destinations';
import { carouselSlugs, projectBy } from '@/data/projects';
import { ProjectCarousel } from './ProjectCarousel';
import { press, testimonials, type Testimonial } from '@/data/content';
import { PressCard } from './PressCard';
import { homeDuvidas } from '@/data/faqs';
import { site, whatsappLink } from '@/config/site';
import { wa } from '@/data/whatsapp';
import { contactHref } from '@/data/services';

const carouselProjects = carouselSlugs.map(projectBy);

/* ------------------------------------------------------------------ QUAL É O SEU CASO */
const caseCtas: Record<Profile, { href: string; label: string }> = {
  morador: { href: contactHref({ interesse: 'instalacao-vaga' }), label: 'Quero um orçamento' },
  sindico: { href: contactHref({ perfil: 'sindico' }), label: 'Falar com um especialista' },
  negocio: { href: contactHref({ perfil: 'empreendimento' }), label: 'Quero oferecer recarga' },
};
const casePhoto: Record<Profile, { name: string; alt: string; position?: string; narrow?: string }> = {
  morador: { name: 'caso-morador', narrow: 'caso-morador-estreito', alt: 'Carregador Eletrix azul-marinho S4 PRO na parede, com caixa de proteção, botão de emergência e placas S.A.V.E.' },
  sindico: { name: 'caso-sindico', alt: 'Carregador azul Eletrix na parede de uma garagem, com a caixa de proteção Eletrix, o quadro de distribuição sinalizado e as placas S.A.V.E.', position: '50% 30%' },
  negocio: { name: 'caso-negocio', alt: 'Garagem com cinco estações de recarga Eletrix lado a lado' },
};

export function WhichCase() {
  const order: Profile[] = ['morador', 'sindico', 'negocio'];
  return (
    <Section tone="paper" id="solucoes" labelledBy="caso-t" className="anchor">
      <Container>
        <SectionHeader id="caso-t" title="Qual é o seu caso?" lead="Escolha o seu perfil e veja o que a Eletrix faz por você." />
        <div data-scene="cases" className="mt-10 grid gap-6 lg:grid-cols-3">
          {order.map((p) => {
            const photo = casePhoto[p];
            return (
              <div key={p} className="case-cell flex">
              <div data-card className="flex w-full">
              <article data-tone="ink" data-spot className="case-card flex w-full flex-col overflow-hidden rounded-3xl shadow-lift">
                {/* no celular a foto é mais baixa, para a pessoa rolar menos */}
                <div className="relative aspect-[8/5] overflow-hidden bg-ink-800 sm:aspect-[4/3]">
                  <div className={`case-photo absolute inset-0 ${photo.narrow ? 'case-still' : ''}`}><div className="case-parallax absolute inset-0"><Picture name={photo.name} alt={photo.alt} fill sizes="(min-width:1024px) 400px, (min-width:640px) 90vw, calc(100vw - 40px)" position={photo.position} narrow={photo.narrow} /></div></div>
                </div>
                <div className="relative flex flex-1 flex-col p-6 md:p-7">
                  <span aria-hidden="true" className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-brand-500 via-brand-500/40 to-transparent md:inset-x-7" />
                  <h3 className="font-display text-[1.35rem] font-bold leading-tight text-white">{profiles[p].title}</h3>
                  <p className="mt-1 text-[1.02rem] font-medium text-brand-400">“{profiles[p].question}”</p>
                  <ul className="mt-4 flex-1 text-[0.98rem] text-white/90">
                    {menu[p].map((s) => (
                      <li key={s.id}>
                        <SiteLink href={s.home ?? s.href} className="group flex min-h-11 items-center gap-3 py-1.5 transition-colors duration-150 hover:text-brand-400">
                          <Icon name={s.icon} size={18} className="shrink-0 text-brand-500" />
                          <span className="flex-1">{s.caseLabel ?? s.name}</span>
                          <Icon name="arrowRight" size={15} className="shrink-0 -translate-x-1 text-brand-400 opacity-0 transition duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100" />
                        </SiteLink>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6"><Button href={caseCtas[p].href} className="w-full">{caseCtas[p].label}</Button></div>
                </div>
              </article>
              </div>
              </div>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}

/* ------------------------------------------------------------------ HUB */
const hubPoints: { icon: IconName; title: string; text: string; anchor?: { href: string; label: string } }[] = [
  { icon: 'key', title: 'Sem mensalidade', text: 'Carregador em comodato por 36 meses.' },
  { icon: 'handshake', title: 'A qualquer momento', text: 'Rescisão sem multa, de qualquer lado.' },
  { icon: 'receipt', title: 'Com bônus ao local', text: 'Além da energia 100% reembolsada.' },
  { icon: 'clock', title: 'SLA de 12 horas', text: 'Carregador de volta, com suporte 24 horas.' },
  { icon: 'chart', title: 'Dados em painel', text: 'Em tempo real, sob solicitação.', anchor: { href: '#painel', label: 'Veja o painel' } },
  { icon: 'phoneApp', title: 'Recarga via app', text: 'O motorista paga pelo celular.', anchor: { href: '#app', label: 'Veja o app' } },
];

/** Hub e app formam um capítulo só: o iPhone da seção seguinte "sai" daqui, e um item aponta para ele. */
export function HubFeature() {
  return (
    <Section tone="ink" id="eletrix-hub" labelledBy="hub-t" className="anchor !pb-36 lg:!pb-44">
      <Container className="relative">
        <div data-scene="hub" className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <div>
            <h2 id="hub-t" data-reveal="title" className="text-h2">Eletrix Hub: recarga tarifada para prédios corporativos e shoppings.</h2>
            <p className="mt-4 max-w-xl text-lead text-fg-muted">A Eletrix instala, opera e dá suporte. O empreendimento não compra o carregador.</p>
            <ul className="hub-points mt-9 grid gap-x-8 gap-y-6 sm:grid-cols-2">
              {hubPoints.map((p) => (
                <li key={p.title} className="hub-point flex gap-4">
                  <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-500/10 text-brand-500 ring-1 ring-inset ring-brand-500/35"><span aria-hidden="true" className="hub-glow" /><span className="relative"><Icon name={p.icon} size={22} /></span></span>
                  <span>
                    <span className="block font-display font-bold text-white">{p.title}</span>
                    <span className="block text-[0.95rem] text-fg-muted">{p.text}</span>
                    {p.anchor && (
                      <a href={p.anchor.href} className="mt-1.5 inline-flex min-h-8 items-center gap-1 text-[0.95rem] font-semibold text-brand-400 underline-offset-4 hover:underline">
                        {p.anchor.label}<Icon name="chevronDown" size={16} />
                      </a>
                    )}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button href={contactHref({ perfil: 'empreendimento', interesse: 'eletrix-hub' })} size="lg">Quero o Eletrix Hub</Button>
              <Button href={whatsappLink(wa.hub)} variant="onDark" size="lg">
                <span className="inline-flex items-center gap-2"><WhatsAppGlyph size={18} /> Falar no WhatsApp</span>
              </Button>
            </div>
            <p className="mt-5 text-[0.97rem] text-fg-muted">Quer os detalhes do modelo? <Link href="/eletrix-hub/" className="font-semibold text-brand-400 underline underline-offset-4 hover:no-underline">Ver como funciona o Hub</Link></p>
          </div>
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            {/* três camadas, para um efeito não brigar com o outro: a moldura fica parada (é ela que mede a rolagem),
                a de dentro chega com a rolagem e a última se inclina com o mouse */}
            <div className="hub-photo relative aspect-[4/5]" data-tilt-area>
              <div className="hub-arrive absolute inset-0">
                <div className="hub-tilt absolute inset-0" data-tilt="4">
                  <span aria-hidden="true" className="hub-halo" />
                  <div className="absolute inset-0 overflow-hidden rounded-3xl shadow-lift ring-1 ring-white/10">
                    <div className="hub-parallax absolute inset-0"><Picture name="totem-orelhao" alt="Dois totens orelhão Eletrix com carregadores, ao lado de um carro elétrico carregando" fill sizes="(min-width:1024px) 480px, 90vw" position="42% 16%" /></div>
                    <div className="absolute inset-0 bg-gradient-to-t from-ink-950/45 via-transparent to-transparent" />
                  </div>
                  {/* a luz que contorna a foto, parente da cobrinha do hero */}
                  <svg aria-hidden="true" focusable="false" viewBox="0 0 400 500" preserveAspectRatio="none" className="hub-trace">
                    {['hub-line', 'hub-head hub-head-glow', 'hub-head hub-head-core'].map((c) => <path key={c} className={c} pathLength={1} d="M20 1.5H380A18.5 18.5 0 0 1 398.5 20V480A18.5 18.5 0 0 1 380 498.5H20A18.5 18.5 0 0 1 1.5 480V20A18.5 18.5 0 0 1 20 1.5Z" />)}
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}

/* ------------------------------------------------------------------ APP (logo depois do Hub) */
const appSteps = ['Baixe o app e cadastre a forma de pagamento.', 'Ache a estação no mapa e conecte o carro.', 'Inicie e acompanhe a recarga pelo app.'];

export function AppSection() {
  return (
    <Section tone="light" labelledBy="app-t" className="!pt-0 md:!pt-0">
      {/* alvo do menu "App": fica na altura do topo do iPhone, que avança sobre a seção de cima */}
      <span id="app" aria-hidden="true" className="absolute left-0 -top-28 h-px w-px lg:-top-24" />
      <Container>
        {/* no desktop, a base do iPhone fica na linha do "Baixe o App" e só o topo avança sobre o Hub */}
        <div className="app-grid" data-scene="app" data-tilt-area>
          <AppCarousel />
          {/* no celular, a carga aparece em barra (no computador, no anel em volta do aparelho) */}
          <div aria-hidden="true" className="charge-bar">
            <Icon name="zap" size={18} className="shrink-0 text-accent" />
            <span className="bar-track"><span className="bar-fill" /></span>
            <b className="tnum"><span data-value>100</span>%</b>
          </div>
          <div className="app-text">
            <h2 id="app-t" data-reveal="title" className="text-h2 max-w-xl">Encontre, recarregue e pague pelo celular.</h2>
            <p className="mt-4 max-w-lg text-lead text-fg-muted">O app Eletrix é a porta de entrada do motorista em cada estação, com pagamento por cartão de crédito ou saldo em carteira. <Link href="/app/" className="whitespace-nowrap font-semibold text-accent underline underline-offset-4 hover:no-underline">Saiba mais<span className="sr-only"> sobre o app Eletrix</span> →</Link></p>
            <ol className="mt-7 space-y-3.5">
              {appSteps.map((t, i) => (
                <li key={t} className="app-step flex items-center gap-3.5 text-[1.02rem] text-fg">
                  <span className="app-num grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-500 font-display text-sm font-extrabold text-ink-950">{i + 1}</span>{t}
                </li>
              ))}
            </ol>
            <div className="app-actions mt-8 flex flex-col items-start gap-4 lg:mt-6 lg:flex-row lg:flex-wrap lg:items-center lg:gap-3 xl:mt-8 xl:gap-5">
              <Button href={site.app.download} size="lg" variant="dark" className="w-full sm:w-auto lg:!hidden">
                <span className="inline-flex items-center gap-2"><Icon name="download" size={19} className="text-brand-400" /> Baixe o App</span>
              </Button>
              <Button href={site.app.downloadDesktop} size="lg" variant="dark" className="!hidden lg:!inline-flex">
                <span className="inline-flex items-center gap-2"><Icon name="download" size={19} className="text-brand-400" /> Baixe o App</span>
              </Button>
              <StoreBadges />
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}

/* ------------------------------------------------------------------ ETAPAS DO SÍNDICO */
const stepIcon: Record<string, IconName> = { Medir: 'gauge', Preparar: 'route', Controlar: 'sliders', Regularizar: 'shield' };

export function Journey() {
  return (
    <Section tone="ink" id="sindicos" labelledBy="jornada-t" className="anchor overflow-hidden !pb-12 md:!pb-16">
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-10 h-[460px] w-[460px] rounded-full bg-brand-500/[0.09] blur-[130px]" />
      <Container className="relative">
        <div className="max-w-2xl">
          <h2 id="jornada-t" data-scene="words" className="text-h2">Para síndicos e gestores: medir, preparar, controlar e regularizar.</h2>
          <p className="mt-4 text-lead text-fg-muted">Contrate só o que precisa ou o pacote completo. Um só parceiro, do laudo à regularização.</p>
        </div>
        <ol data-scene="journey" className="journey mt-12 grid gap-y-9 lg:grid-cols-4 lg:gap-x-6">
          {journey.map((s, i) => (
            <li key={s.slug} className="relative pl-16 lg:pl-0 lg:text-center">
              {i < journey.length - 1 && (
                <span aria-hidden="true" className="journey-line absolute -bottom-9 left-5 top-12 w-0.5 -translate-x-1/2 lg:bottom-auto lg:left-[calc(50%+1.75rem)] lg:top-5 lg:h-0.5 lg:w-[calc(100%-2rem)] lg:translate-x-0 lg:-translate-y-1/2">
                  <span className="journey-fill" />
                  <span className="journey-tip"><i /></span>
                </span>
              )}
              <span className="journey-node absolute left-0 top-0 grid h-10 w-10 place-items-center rounded-full font-display text-lg font-extrabold lg:relative lg:mx-auto"><span aria-hidden="true" className="journey-on" /><span className="relative">{i + 1}</span></span>
              <h3 className="font-display text-[1.45rem] font-extrabold leading-none text-white lg:mt-5">{s.step}</h3>
              <p className="mt-1.5 flex items-center gap-2 font-semibold text-accent lg:justify-center"><span className="journey-icon"><Icon name={stepIcon[s.step!]} size={17} /></span>{s.name}</p>
              <p className="mt-2 text-[0.97rem] text-fg-muted lg:mx-auto lg:max-w-[16rem]">{s.tagline}</p>
              {s.slug !== 'adequacao-it-41' && s.price && <p className="mt-2 text-sm font-semibold text-white">{s.price}</p>}
              <Link href={s.href} className="mt-1 inline-flex min-h-11 items-center text-[0.95rem] font-semibold text-accent underline underline-offset-4 hover:no-underline">Saiba mais<span className="sr-only">: {s.name}</span></Link>
            </li>
          ))}
        </ol>
        {/* fechamento da seção: um bloco que encerra as quatro etapas, alinhado à mesma grade */}
        <div data-tone="light" className="relative mt-12 overflow-hidden rounded-3xl p-6 shadow-lift md:mt-14 md:p-9 lg:grid lg:grid-cols-4 lg:items-center lg:gap-x-6">
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand-700 via-brand-500 to-brand-300" />
          <div className="relative flex gap-4 lg:col-span-3 lg:items-center">
            <span className="hidden h-14 w-14 shrink-0 place-items-center rounded-2xl bg-ink-900 text-brand-500 sm:grid"><Icon name="clipboard" size={26} /></span>
            <div>
              <p className="font-display text-[1.45rem] font-extrabold leading-tight text-fg md:text-[1.7rem]">Não sabe por onde começar?</p>
              <p className="mt-1.5 text-fg-muted">A gente avalia o seu prédio e indica o primeiro passo. <Link href="/condominios/" className="font-semibold text-accent underline underline-offset-4 hover:no-underline">Ver o caminho completo</Link></p>
            </div>
          </div>
          <div className="relative mt-6 lg:mt-0 lg:justify-self-end">
            <Button href={contactHref({ perfil: 'sindico' })} size="lg" magnetic className="w-full lg:w-auto">Agendar avaliação do prédio</Button>
          </div>
        </div>
      </Container>
    </Section>
  );
}

/* ------------------------------------------------------------------ ESTAÇÕES: mapa em cima, prédios embaixo */
const regions = ['Norte', 'Nordeste', 'Centro-Oeste', 'Sudeste', 'Sul'];

/** Número que a cena do mapa faz contar. O valor final reserva a largura, para o texto não se mexer. */
function Counting({ value }: { value: number }) {
  return (
    <>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="tnum inline-grid text-right">
        <span className="invisible col-start-1 row-start-1">{value}</span>
        <span data-count={value} className="col-start-1 row-start-1">{value}</span>
      </span>
    </>
  );
}

export function Stations() {
  const [estacoes, cidades, estados] = site.stats;
  return (
    <Section tone="dark" id="estacoes" labelledBy="est-t" className="anchor overflow-hidden !pb-14 md:!pb-20">
      <div aria-hidden="true" className="pointer-events-none absolute -left-32 top-24 h-[520px] w-[520px] rounded-full bg-brand-500/[0.09] blur-[140px]" />
      <Container className="relative">
        <div data-scene="network" className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <div>
            <h2 id="est-t" data-reveal="title" className="text-[clamp(2.1rem,1.4rem+2.9vw,3.6rem)] font-extrabold leading-[1.06] tracking-[-0.03em]">Onde a Eletrix opera.</h2>
            <p data-counting className="mt-5 max-w-md text-lead text-fg-muted">
              Mais de <strong className="font-semibold text-white"><Counting value={estacoes.value} /> estações de recarga</strong> em mais de <Counting value={cidades.value} /> cidades e <Counting value={estados.value} /> estados, nas cinco regiões do país.
            </p>
            <ul data-chips aria-label="Regiões com estações Eletrix" className="mt-7 flex max-w-lg flex-wrap gap-2">
              {regions.map((r) => (
                <li key={r} data-region className="inline-flex items-center gap-1.5 rounded-full border border-brand-400/35 bg-brand-500/[0.08] py-1.5 pl-3 pr-3.5 text-[0.82rem] font-semibold text-white">
                  <span aria-hidden="true" className="h-2 w-2 rounded-full bg-brand-500 shadow-[0_0_10px_2px_rgba(16,183,255,.7)]" />{r}
                </li>
              ))}
            </ul>
            <p className="mt-7 hidden max-w-sm border-l-2 border-brand-500 pl-4 text-[0.97rem] text-fg-muted lg:block">Os pontos azuis marcam endereços com recarga Eletrix, em operação ou em instalação. No detalhe, a Grande São Paulo.</p>
          </div>
          <StationsMap />
        </div>
      </Container>

      <div id="portfolio" data-scene="buildings" className="anchor-inner relative mt-14 md:mt-20">
        <div aria-hidden="true" className="absolute inset-x-0 -top-7 h-px bg-gradient-to-r from-transparent via-brand-500/60 to-transparent md:-top-10" />
        <ProjectCarousel
          title="Alguns endereços da rede"
          label="Prédios com recarga Eletrix"
          slides={carouselProjects.map((p) => ({
            name: p.name,
            place: `${p.city}, ${p.uf}`,
            // no celular o cartão do centro ocupa três quartos da tela; 60vw pede a versão de 720 px em telas densas
            photo: <Picture name={`q-${p.image}`} alt={p.alt} fill sizes="(min-width:1280px) 480px, (min-width:768px) 400px, 60vw" />,
          }))}
        />
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ POR QUE A ELETRIX */
const pillars = [
  { title: 'Padrão', line: 'Instalação dentro da norma, do projeto à ART.', proof: 'Conformidade com a IT-41 e equipamentos WEG, Intelbras e Livoltek' },
  { title: 'Operação', line: 'Time técnico próprio e suporte 24 horas.', proof: 'Carregador de Hub funcionando em até 12 horas' },
  { title: 'Confiança', line: 'Nenhuma estação desinstalada por falta de suporte.', proof: 'Contrato sem multa, com rescisão a qualquer momento' },
];

export function Why() {
  return (
    <Section tone="light" labelledBy="why-t" className="overflow-hidden">
      <Container>
        <div data-scene="why" className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          {/* no celular as fotos ficam baixas (16:10), para o texto ter o protagonismo */}
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="why-photo relative aspect-[16/10] overflow-hidden rounded-3xl shadow-lift lg:aspect-[4/5] lg:w-[82%]">
              <div className="why-zoom absolute inset-0"><Picture name="case-4" alt="Estação de recarga Eletrix numerada em uma parede de garagem" fill sizes="(min-width:1024px) 420px, 90vw" className="object-[50%_42%] lg:object-center" /></div>
              <span aria-hidden="true" className="why-curtain why-curtain-left" />
              <span aria-hidden="true" className="why-curtain why-curtain-right" />
            </div>
            <div className="why-inset absolute -bottom-5 right-0 aspect-[4/3] w-[38%] overflow-hidden rounded-2xl border-4 border-white shadow-lift lg:-bottom-6 lg:w-[58%] lg:border-[6px]">
              <Picture name="hub-recarga" alt="Técnico da Eletrix conectando o plug a uma estação de recarga" fill sizes="280px" position="60% 50%" />
            </div>
          </div>
          <div>
            <h2 id="why-t" data-reveal="title" className="text-h2">Por que a Eletrix.</h2>
            <ul className="mt-8 divide-y divide-ink-900/10 border-y border-ink-900/10">
              {pillars.map((p) => (
                <li key={p.title} className="why-pillar relative py-6 pl-5">
                  <span aria-hidden="true" className="why-bar" />
                  <div className="why-body grid gap-1 sm:grid-cols-[8.5rem_1fr] sm:gap-6">
                    <h3 className="font-display text-2xl font-extrabold text-accent">{p.title}</h3>
                    <div>
                      <p className="font-display text-[1.2rem] font-bold leading-snug text-ink-900">{p.line}</p>
                      <p className="mt-1 text-[0.95rem] text-fg-muted">{p.proof}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </Section>
  );
}

/* ------------------------------------------------------------------ TROCA DE OPERADOR */
export function SwitchOperator() {
  return (
    <Section tone="brand" tight labelledBy="troca-t">
      <Container>
        <div data-scene="switch" className="grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <h2 id="troca-t" data-scene="words" className="text-h2">Já tem carregadores no prédio? Assumimos a operação e regularizamos.</h2>
            <p className="mt-4 max-w-2xl text-lead">A Eletrix substitui os equipamentos, adequa tudo à IT-41 e opera, com reembolso da energia e repasse ao prédio. Mais de 50 estações já migraram para a Eletrix nos últimos meses.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href="/troca-de-operador/" variant="dark" size="lg">Como funciona a troca</Button>
              <Button href={whatsappLink(wa.troca)} variant="dark" size="lg" icon="whatsapp">Falar no WhatsApp</Button>
            </div>
          </div>
          <div>
            <div data-tone="light" className="switch-card rounded-2xl p-7 shadow-lift">
              <p className="font-display text-lg font-bold">Em muitos casos, sem custo para o condomínio.</p>
              <p className="mt-1 text-sm text-fg-muted">As condições são avaliadas por empreendimento.</p>
              <CheckList className="mt-5" items={['Equipamentos substituídos', 'Adequação à IT-41', 'Suporte 24 horas', 'Reembolso da energia e repasse ao prédio']} />
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}

/* ------------------------------------------------------------------ DEPOIMENTOS (provisórios) */
/** O depoimento aparece uma vez só; o trecho que resume o resultado ganha destaque. */
function Quote({ t }: { t: Testimonial }) {
  const [before, after] = t.quote.split(t.highlight);
  return <>{before}<mark>{t.highlight}</mark>{after}</>;
}

export function Testimonials() {
  if (!site.flags.showPlaceholderTestimonials) return null;
  const [main, ...others] = testimonials;
  return (
    <Section tone="ink" id="depoimentos" labelledBy="dep-t" className="overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 top-0 h-[480px] w-[480px] rounded-full bg-brand-500/10 blur-[130px]" />
      <Container className="relative">
        <SectionHeader id="dep-t" title="O que muda quando a operação funciona." />
        {/* TODO: depoimentos provisórios (placeholder: true). Substituir por reais antes do lançamento oficial. */}
        <div data-scene="voices" className="mt-10 grid gap-5 lg:grid-cols-[1.08fr_0.92fr] lg:gap-6">
          <figure data-spot data-placeholder={main.placeholder} className="flex flex-col overflow-hidden rounded-3xl bg-ink-800 ring-1 ring-white/10">
            <div aria-hidden="true" className="relative h-52 sm:h-64 lg:h-auto lg:min-h-[17rem] lg:flex-1">
              <div className="absolute inset-0"><Picture name={main.photo} alt="" fill sizes="(min-width:1024px) 640px, 100vw" position="50% 52%" /></div>
              <div className="absolute inset-0 bg-gradient-to-t from-ink-800 via-ink-800/10 to-transparent" />
            </div>
            <div className="relative px-6 pb-7 md:px-10 md:pb-10">
              <span aria-hidden="true" className="-mt-9 block h-10 font-display text-[7rem] font-extrabold leading-[0.9] text-brand-500 drop-shadow-[0_4px_18px_rgba(5,11,20,.8)] md:-mt-12 md:h-12 md:text-[8.5rem]">“</span>
              <blockquote className="quote mt-3 font-display text-[1.3rem] font-semibold leading-[1.45] text-white/80 md:text-[1.6rem] md:leading-[1.42]"><p><Quote t={main} /></p></blockquote>
              <figcaption className="mt-6 flex items-center gap-4">
                <span aria-hidden="true" className="h-10 w-1 shrink-0 rounded-full bg-brand-500" />
                <span><span className="block font-display text-lg font-bold text-white">{main.role}</span><span className="block text-sm text-fg-muted">{main.place}</span></span>
              </figcaption>
            </div>
          </figure>
          <div className="grid gap-5 lg:grid-rows-2 lg:gap-6">
            {others.map((t) => (
              <figure key={t.role} data-tone="light" data-placeholder={t.placeholder} className="grid overflow-hidden rounded-3xl shadow-lift sm:grid-cols-[38%_1fr] lg:grid-cols-[34%_1fr]">
                <div aria-hidden="true" className="relative h-36 sm:h-auto">
                  <div className="absolute inset-0"><Picture name={t.photo} alt="" fill sizes="(min-width:1024px) 200px, (min-width:640px) 38vw, 100vw" position="50% 54%" /></div>
                </div>
                <div className="flex flex-col justify-center p-6 md:p-7">
                  <blockquote className="quote quote-light text-[1.04rem] leading-[1.6] text-fg-muted"><p><span aria-hidden="true">“</span><Quote t={t} /><span aria-hidden="true">”</span></p></blockquote>
                  <figcaption className="mt-5 border-t border-hair pt-4"><span className="block font-display font-bold text-fg">{t.role}</span><span className="block text-sm text-fg-muted">{t.place}</span></figcaption>
                </div>
              </figure>
            ))}
          </div>
        </div>
      </Container>
    </Section>
  );
}

/* ------------------------------------------------------------------ IMPRENSA */
export function PressSection() {
  return (
    <Section tone="light" labelledBy="imp-t">
      <Container>
        <SectionHeader id="imp-t" title="A Eletrix no Estadão." />
        <ul className="mt-10 grid gap-6 md:grid-cols-2">
          {press.map((p) => (
            <li key={p.slug}><PressCard item={p} /></li>
          ))}
        </ul>
        <div className="mt-10 flex justify-center">
          <Button href="/imprensa/" variant="secondary" size="lg">Ver imprensa</Button>
        </div>
      </Container>
    </Section>
  );
}

/* ------------------------------------------------------------------ DÚVIDAS FREQUENTES */
export function HomeDuvidas() {
  return (
    <Section tone="paper" labelledBy="duv-t" id="duvidas" className="anchor !pb-32 md:!pb-44">
      <JsonLd data={faqLd(homeDuvidas.map(({ q, a }) => ({ q, a })))} />
      <Container>
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h2 id="duv-t" className="text-h2">Dúvidas frequentes</h2>
            <p className="mt-4 text-lead text-fg-muted">As perguntas que mais aparecem na assembleia e na portaria.</p>
            <div className="mt-7"><Button href="/guias/" variant="secondary">Ver todas as dúvidas</Button></div>
          </div>
          <div className="divide-y divide-hair rounded-2xl border border-hair bg-card px-6 shadow-card">
            {homeDuvidas.map((f) => (
              <details key={f.q} className="group">
                <summary className="flex items-start justify-between gap-6 py-5 text-left font-display text-[1.08rem] font-semibold leading-snug text-fg transition hover:text-accent">
                  <span>{f.q}</span>
                  <Icon name="chevronDown" size={20} className="chev mt-1 shrink-0 text-accent transition-transform duration-200" />
                </summary>
                <div className="pb-6 pr-8 text-fg-muted">
                  <p>{f.a}</p>
                  <Link href={f.href} className="mt-3 inline-block font-semibold text-accent underline underline-offset-4 hover:no-underline">Ler o guia completo</Link>
                </div>
              </details>
            ))}
          </div>
        </div>
      </Container>
    </Section>
  );
}
