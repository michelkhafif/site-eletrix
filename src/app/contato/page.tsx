import Link from 'next/link';
import { pageMeta } from '@/lib/seo';
import { JsonLd } from '@/components/seo/JsonLd';
import { SITE_URL, absoluteUrl, site, whatsappLink } from '@/config/site';
import { orgId } from '@/lib/jsonld';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Container } from '@/components/ui/Section';
import { Picture } from '@/components/ui/Picture';
import { Icon } from '@/components/ui/Icon';
import { WhatsAppGlyph } from '@/components/ui/WhatsAppGlyph';
import { SupportGlyph } from '@/components/ui/SupportGlyph';
import { ContactForm } from '@/components/forms/ContactForm';
import { wa } from '@/data/whatsapp';

const PATH = '/contato/';
export const metadata = pageMeta(PATH);

const a = site.contact.address;
const ld = {
  '@context': 'https://schema.org',
  '@type': 'ContactPage',
  url: absoluteUrl(PATH),
  mainEntity: {
    '@type': ['LocalBusiness', 'Organization'],
    '@id': orgId,
    name: site.name,
    image: `${SITE_URL}/og/home.png`,
    telephone: site.contact.phoneCommercialTel,
    email: site.contact.email,
    address: { '@type': 'PostalAddress', streetAddress: a.street, addressLocality: a.city, addressRegion: a.state, postalCode: a.zip, addressCountry: 'BR' },
  },
};

type Channel = { href: string; external?: boolean; popup?: boolean; icon: React.ReactNode; bubble: string; title: string; value: string; note?: string };

const commercial: Channel[] = [
  { href: whatsappLink(wa.default), external: true, icon: <WhatsAppGlyph size={22} />, bubble: 'bg-[#25D366] text-white', title: 'WhatsApp comercial', value: site.contact.phoneCommercialDisplay },
  { href: `mailto:${site.contact.email}`, icon: <Icon name="mail" size={20} strokeWidth={1.9} />, bubble: 'bg-brand-500 text-ink-950', title: 'E-mail', value: site.contact.email },
];
const support: Channel[] = [
  { href: `tel:${site.contact.support0800Tel}`, icon: <Icon name="phone" size={20} strokeWidth={1.9} />, bubble: 'bg-white text-ink-950', title: 'Telefone, 24 horas', value: site.contact.support0800Display },
  { href: whatsappLink(wa.suporte, 'support'), external: true, icon: <WhatsAppGlyph size={22} />, bubble: 'bg-white text-[#0B6B34]', title: 'WhatsApp, das 8h às 20h', value: site.contact.phoneSupportDisplay },
];
/** No computador, comercial e suporte em dois grupos, cada um com o seu título. */
const groups = [
  { id: 'comercial', title: 'Comercial', hint: 'orçamentos e visitas', items: commercial, box: 'ring-brand-400/45 bg-brand-500/[0.07]', mark: 'bg-brand-500' },
  { id: 'suporte', title: 'Suporte', hint: 'problema em uma estação', items: support, box: 'ring-white/20 bg-white/[0.03]', mark: 'bg-white' },
];

const tile = 'group flex h-full w-full flex-col items-center justify-center gap-1.5 rounded-2xl bg-white/[0.06] px-2 py-3 text-center ring-1 ring-white/10 transition hover:bg-white/[0.1] hover:ring-brand-400/60';
const tileBubble = 'grid h-9 w-9 shrink-0 place-items-center rounded-full';
const tileTitle = 'block text-[0.8rem] font-semibold leading-tight text-white';

/**
 * Contato curto: no celular, três canais compactos (o de suporte abre o popup com WhatsApp e ligação) e o
 * formulário logo abaixo. No computador, os canais em dois grupos, comercial e suporte, ao lado do formulário.
 */
export default function ContactPage() {
  return (
    <>
      <JsonLd data={ld} />
      <section data-tone="dark" aria-labelledby="contato-t" className="relative isolate overflow-hidden pb-14 pt-[calc(var(--header-h)+12px)] md:pb-20 md:pt-[calc(var(--header-h)+32px)] lg:pt-[calc(var(--header-h)+36px)]">
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          <Picture name="aqwa-noite" alt="" priority fill sizes="100vw" className="opacity-25" />
          <div className="absolute inset-0 bg-gradient-to-b from-ink-950/80 via-ink-950/90 to-ink-950" />
          <div className="absolute -left-40 top-1/4 h-[480px] w-[480px] rounded-full bg-brand-500/20 blur-[130px]" />
        </div>
        <Container>
          <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-14">
            <div>
              <div className="mb-4 hidden lg:block"><Breadcrumbs items={[{ name: 'Contato', href: PATH }]} /></div>
              <h1 id="contato-t" className="font-display text-[1.75rem] font-extrabold leading-tight tracking-tight text-white md:text-[2.5rem] lg:text-[2.5rem] lg:leading-[1.06] xl:text-[3rem]">Fale com a Eletrix</h1>
              <p className="mt-1 text-[0.97rem] text-muted-dark md:text-lead lg:mt-3">Escolha um canal ou envie o formulário.</p>

              {/* celular e tablet: três atalhos */}
              <ul className="mt-4 grid grid-cols-3 gap-2 lg:hidden" aria-label="Canais de contato">
                <li>
                  <a href={whatsappLink(wa.default)} target="_blank" rel="noopener noreferrer" className={tile}>
                    <span className={`${tileBubble} bg-[#25D366] text-white`}><WhatsAppGlyph size={22} /></span>
                    <span className={tileTitle}>WhatsApp</span>
                  </a>
                </li>
                <li>
                  <a href={`mailto:${site.contact.email}`} className={tile}>
                    <span className={`${tileBubble} bg-brand-500 text-ink-950`}><Icon name="mail" size={20} strokeWidth={1.9} /></span>
                    <span className={tileTitle}>E-mail</span>
                  </a>
                </li>
                <li>
                  <Link href="/suporte/" aria-haspopup="dialog" className={tile}>
                    <span className={`${tileBubble} bg-white text-ink-950`}><SupportGlyph size={24} /></span>
                    <span className={tileTitle}>Suporte</span>
                  </Link>
                </li>
              </ul>

              {/* computador: comercial e suporte separados */}
              <div className="mt-7 hidden space-y-4 lg:block">
                {groups.map((g) => (
                  <section key={g.id} aria-labelledby={`canais-${g.id}`} className={`rounded-3xl p-3 ring-1 ${g.box}`}>
                    <h2 id={`canais-${g.id}`} className="flex items-baseline gap-2.5 px-2 pb-2.5 pt-1 font-display text-lg font-bold text-white">
                      <span aria-hidden="true" className={`h-2.5 w-2.5 shrink-0 self-center rounded-full ${g.mark}`} />
                      {g.title}<span className="font-sans text-sm font-normal text-muted-dark">{g.hint}</span>
                    </h2>
                    <ul className="space-y-2">
                      {g.items.map((c) => (
                        <li key={c.title}>
                          <a href={c.href} {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="group flex items-center gap-4 rounded-2xl bg-white/[0.06] px-4 py-2.5 ring-1 ring-white/10 transition hover:bg-white/[0.11] hover:ring-brand-400/60">
                            <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${c.bubble}`}>{c.icon}</span>
                            <span className="min-w-0">
                              <span className="block text-sm font-medium leading-tight text-muted-dark">{c.title}</span>
                              <span className="tnum block font-display text-lg font-bold leading-snug text-white [overflow-wrap:anywhere]">{c.value}</span>
                            </span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            </div>
            <div data-tone="light" className="rounded-3xl p-4 shadow-[0_30px_80px_-30px_rgba(0,0,0,.8)] sm:p-8">
              <h2 className="sr-only">Formulário de contato</h2>
              <ContactForm origin={PATH} readParams />
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
