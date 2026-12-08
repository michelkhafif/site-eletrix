import Link from 'next/link';
import { pageMeta } from '@/lib/seo';
import { JsonLd } from '@/components/seo/JsonLd';
import { softwareApplicationLd } from '@/lib/jsonld';
import { PageHero } from '@/components/sections/PageHero';
import { Band } from '@/components/sections/Band';
import { RelatedLinks } from '@/components/sections/Blocks';
import { AppCarousel } from '@/components/sections/AppCarousel';
import { FAQ } from '@/components/sections/FAQ';
import { DuvidasSobre } from '@/components/sections/DuvidasSobre';
import { CTABand } from '@/components/sections/CTABand';
import { Button } from '@/components/ui/Button';
import { Container, Section } from '@/components/ui/Section';
import { Icon } from '@/components/ui/Icon';
import { StoreBadges } from '@/components/ui/StoreBadges';
import { faqs } from '@/data/faqs';
import { wa } from '@/data/whatsapp';
import { site } from '@/config/site';

const PATH = '/app/';
export const metadata = pageMeta(PATH);

const steps = [
  { title: 'Baixe o app Eletrix', text: 'Disponível para iPhone e Android.' },
  { title: 'Cadastre-se', text: 'Crie a sua conta no próprio app.' },
  { title: 'Defina a forma de pagamento', text: 'Cartão de crédito ou saldo em carteira.' },
  { title: 'Conecte o carro', text: 'Ache a estação no mapa e encaixe o plugue Tipo 2.' },
  { title: 'Inicie pelo app', text: 'Acompanhe a recarga pela tela do celular.' },
];

export default function AppPage() {
  return (
    <>
      <JsonLd data={softwareApplicationLd()} />
      <PageHero
        crumbs={[{ name: 'App Eletrix', href: PATH }]}
        eyebrow="Para quem recarrega"
        title="App Eletrix: encontre, recarregue e pague pelo celular."
        lead="O app Eletrix é a porta de entrada do motorista em cada estação, com pagamento por cartão de crédito ou saldo em carteira."
        actions={<>
          <Button href={site.app.download} size="lg" icon="download" className="lg:!hidden">Baixe o App</Button>
          <Button href={site.app.downloadDesktop} size="lg" icon="download" className="!hidden lg:!inline-flex">Baixe o App</Button>
          <Button href="#como-usar" variant="onDark" size="lg" icon="chevronDown">Ver como usar</Button>
        </>}
        bg={{ name: 'hub-recarga', position: '60% 50%' }}
      />

      <Section tone="light" id="como-usar" labelledBy="como-usar-t">
        <Container>
          <div className="app-grid">
            <AppCarousel />
            <div className="app-text">
              <h2 id="como-usar-t" className="text-h2 max-w-xl">Como usar o app em uma estação.</h2>
              <ol className="mt-7 space-y-5">
                {steps.map((s, i) => (
                  <li key={s.title} className="flex gap-3.5">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-500 font-display text-sm font-extrabold text-ink-950">{i + 1}</span>
                    <span>
                      <span className="block font-display text-[1.08rem] font-bold leading-snug text-fg">{s.title}</span>
                      <span className="block text-fg-muted">{s.text}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <StoreBadges className="mt-8" />
            </div>
          </div>
        </Container>
      </Section>

      <Section tone="dark" tight id="suporte-do-app">
        <Container>
          <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
            <div>
              <h2 className="text-h3 max-w-2xl text-white">A recarga não iniciou?</h2>
              <p className="mt-3 max-w-2xl text-muted-dark">Ligue para o <a href={`tel:${site.contact.support0800Tel}`} className="font-semibold text-white underline underline-offset-4">{site.contact.support0800Display}</a>, a qualquer hora, ou veja o que conferir na página de <Link href="/suporte/" className="font-semibold text-white underline underline-offset-4">suporte</Link>.</p>
            </div>
            <Button href="/suporte/" size="lg"><span className="inline-flex items-center gap-2"><Icon name="headset" size={18} /> Falar com o suporte</span></Button>
          </div>
        </Container>
      </Section>

      <FAQ items={faqs.app} />

      <DuvidasSobre path={PATH} />
      <Band tone="light" id="continue" title="Soluções que se complementam.">
        <RelatedLinks items={[
          { href: '/instalacao-carregador-residencial/', kicker: 'Morador', title: 'Instalação na vaga', text: 'Carregue em casa e pague na sua conta de luz.' },
          { href: '/eletrix-hub/', kicker: 'Empreendimentos', title: 'Eletrix Hub', text: 'Estações tarifadas, operadas pela Eletrix.' },
          { href: '/eletrix-rent/', kicker: 'Recarga coletiva', title: 'Eletrix Rent', text: 'Locação com mensalidade fixa.' },
        ]} />
      </Band>
      <CTABand title="Quer recarga no seu endereço?" text="Conte o seu caso. A Eletrix indica a solução e agenda a visita técnica." whatsappMessage={wa.geral} bg="totem-orelhao" />
    </>
  );
}
