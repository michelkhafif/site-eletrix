/**
 * Dados estruturados (JSON-LD). Os dados da empresa vêm de um lugar só: src/config/site.ts.
 * As entidades se ligam por @id (#organization e #website).
 */
import { SITE_URL, absoluteUrl, site } from '@/config/site';

export const orgId = `${SITE_URL}/#organization`;
export const websiteId = `${SITE_URL}/#website`;
const allDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** Referência curta à empresa, para o @id fazer sentido também fora da home. */
const orgRef = () => ({ '@type': 'Organization', '@id': orgId, name: site.name, url: absoluteUrl('/') });

export function organizationLd() {
  return {
    '@context': 'https://schema.org',
    // empresa com sede aberta ao contato: os dois tipos descrevem a mesma entidade
    '@type': ['Organization', 'LocalBusiness'],
    '@id': orgId,
    name: site.name,
    legalName: site.legalName,
    url: absoluteUrl('/'),
    logo: { '@type': 'ImageObject', url: `${SITE_URL}/icon-512.png`, width: 512, height: 512 },
    image: `${SITE_URL}/og/eletrix.png`,
    foundingDate: String(site.foundedYear),
    slogan: site.tagline,
    taxID: site.cnpj,
    email: site.contact.email,
    telephone: site.contact.phoneCommercialTel,
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${site.contact.address.street}, ${site.contact.address.district}`,
      addressLocality: site.contact.address.city,
      addressRegion: site.contact.address.state,
      postalCode: site.contact.address.zip,
      addressCountry: 'BR',
    },
    contactPoint: [
      // o comercial atende pelo contato do site
      { '@type': 'ContactPoint', contactType: 'sales', url: absoluteUrl('/contato/'), email: site.contact.email, availableLanguage: 'pt-BR' },
      {
        '@type': 'ContactPoint', contactType: 'customer support', telephone: site.contact.support0800Display, contactOption: 'TollFree', availableLanguage: 'pt-BR',
        hoursAvailable: { '@type': 'OpeningHoursSpecification', dayOfWeek: allDays, opens: '00:00', closes: '23:59' },
      },
      {
        '@type': 'ContactPoint', contactType: 'customer support', name: 'Suporte por WhatsApp', telephone: `+${site.contact.whatsappSupport}`, availableLanguage: 'pt-BR',
        hoursAvailable: { '@type': 'OpeningHoursSpecification', dayOfWeek: site.contact.whatsappSupportSchedule.days, opens: site.contact.whatsappSupportSchedule.opens, closes: site.contact.whatsappSupportSchedule.closes },
      },
    ],
    sameAs: [site.social.instagram, site.social.linkedin].filter(Boolean),
  };
}

export function websiteLd() {
  return { '@context': 'https://schema.org', '@type': 'WebSite', '@id': websiteId, name: site.name, alternateName: [...site.google.alternateNames], url: absoluteUrl('/'), inLanguage: 'pt-BR', publisher: { '@id': orgId } };
}

export function breadcrumbLd(items: { name: string; href: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: absoluteUrl(c.href) })),
  };
}

export function faqLd(items: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
}

/** Serviço, sem preços. */
export function serviceLd(o: { name: string; description: string; path: string; areaServed?: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: o.name,
    description: o.description,
    url: absoluteUrl(o.path),
    provider: orgRef(),
    areaServed: o.areaServed ?? 'BR',
  };
}

/** O app, sem nota nem avaliações de loja. */
export function softwareApplicationLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Eletrix',
    description: 'Aplicativo para encontrar estações Eletrix, iniciar a recarga do carro elétrico e pagar pelo celular.',
    url: absoluteUrl('/app/'),
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'iOS, Android',
    installUrl: [site.app.appStore, site.app.playStore],
    inLanguage: 'pt-BR',
    publisher: orgRef(),
  };
}

export function articleLd(o: { title: string; description: string; path: string; datePublished: string; dateModified: string; image: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: o.title,
    description: o.description,
    url: absoluteUrl(o.path),
    mainEntityOfPage: absoluteUrl(o.path),
    datePublished: o.datePublished,
    dateModified: o.dateModified,
    image: o.image,
    inLanguage: 'pt-BR',
    author: { '@type': 'Organization', name: 'Equipe técnica Eletrix', url: absoluteUrl('/sobre/') },
    publisher: { ...orgRef(), logo: { '@type': 'ImageObject', url: `${SITE_URL}/icon-512.png` } },
    isPartOf: { '@id': websiteId },
  };
}
