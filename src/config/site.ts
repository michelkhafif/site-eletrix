/**
 * Configuração central do site. Tudo que muda entre teste (GitHub Pages) e produção (eletrix.mobi)
 * ou que o dono precisa ajustar fica aqui.
 */

const env = process.env.NEXT_PUBLIC_SITE_ENV === 'production' ? 'production' : 'test';

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (env === 'production' ? 'https://eletrix.mobi' : 'https://michelkhafif.github.io/site-eletrix')
).replace(/\/$/, '');

/** Página do app na App Store do Brasil */
const APP_STORE = 'https://apps.apple.com/br/app/eletrix/id6444454547';

export const site = {
  env,
  isProduction: env === 'production',
  /** Em teste todas as páginas saem com noindex e robots.txt com Disallow: / */
  indexable: env === 'production',
  url: SITE_URL,
  name: 'Eletrix',
  legalName: 'Eletrix5 Comércio e Serviços Ltda',
  cnpj: '51.055.198/0001-41',
  foundedYear: 2021,
  tagline: 'Carregando seu futuro',
  motto: 'Qualidade de serviço à altura de um AAA.',
  mission: 'Ser a maior rede de recarga do Brasil, conectada à rotina real das pessoas.',
  locale: 'pt-BR',

  stats: [
    { value: 300, prefix: '+', suffix: '', label: 'estações de recarga' },
    { value: 22, prefix: '+', suffix: '', label: 'cidades' },
    { value: 11, prefix: '+', suffix: '', label: 'estados' },
    { value: 6, prefix: '+', suffix: ' mil', label: 'clientes' },
  ],

  contact: {
    // Comercial: todos os botões de WhatsApp comerciais e residenciais
    whatsappCommercial: '5511965755730',
    phoneCommercialDisplay: '+55 11 96575-5730',
    phoneCommercialTel: '+5511965755730',
    // Suporte a usuários das estações: popup de suporte, página /suporte/ e rodapé
    whatsappSupport: '5511919552120',
    phoneSupportDisplay: '+55 11 91955-2120',
    /** O WhatsApp de suporte atende neste horário; fora dele, vale o 0800 */
    whatsappSupportHours: 'Seg a sex, das 8h às 22h',
    /** Mesmo horário, para espaço apertado */
    whatsappSupportHoursShort: 'Seg–sex, 8h–22h',
    /** Mesmo horário, nos dados estruturados (JSON-LD) */
    whatsappSupportSchedule: { days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:00', closes: '22:00' },
    support0800Display: '0800 444 1044',
    support0800Tel: '08004441044',
    support0800Hours: '24 horas, todos os dias',
    email: 'contato@eletrix5.com.br',
    address: {
      street: 'Av. Angélica, 688 – Conj. 801',
      district: 'Santa Cecília',
      city: 'São Paulo',
      state: 'SP',
      zip: '01228-000',
    },
  },

  social: {
    instagram: 'https://www.instagram.com/eletrix.mobi/',
    instagramHandle: '@eletrix.mobi',
    // TODO: confirmar URL oficial da página da Eletrix no LinkedIn
    linkedin: '',
  },

  app: {
    /** "Baixe o App" no celular (abaixo de 1024 px): abre a Google Play ou a App Store conforme o aparelho */
    download: 'https://coderbox.com.br/redirect/?empresa=eletrix',
    /** "Baixe o App" no computador (1024 px ou mais, o mesmo ponto em que o menu muda) */
    downloadDesktop: APP_STORE as string,
    appStore: APP_STORE as string,
    playStore: 'https://play.google.com/store/apps/details?id=com.coderbox.eletrix&hl=pt_BR&gl=US',
  },

  form: {
    // Serviço sem backend. Na primeira submissão o FormSubmit envia um e-mail de confirmação
    // para adm@eletrix5.com.br; o dono precisa clicar para ativar (ver docs/PENDENCIAS.md).
    endpoint: 'https://formsubmit.co/ajax/adm@eletrix5.com.br',
    recipient: 'adm@eletrix5.com.br',
  },

  /** Google: marca que prova ao Search Console que o domínio é da Eletrix. É a mesma que estava no site anterior:
      sem ela, a propriedade já verificada deixaria de valer. Só sai no site de produção. */
  google: {
    siteVerification: 'xzsxRKJ15S_7bBLOL5Z8_YSHq9EfEIyYwn9V8M2lQOE',
    /** Outros nomes pelos quais o Google pode reconhecer o site (o "Eletrix Hub" saiu: é o nome de um produto, que tem página própria) */
    alternateNames: ['Eletrix5', 'eletrix.mobi'],
  },

  analytics: {
    // Deixe vazio para desativar. Só carregam em produção e depois do aceite de cookies.
    // (as variáveis de ambiente servem para testar o consentimento sem editar este arquivo)
    ga4Id: process.env.NEXT_PUBLIC_GA4_ID || '',
    metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID || '',
  },

  flags: {
    /** Ativar quando as estações marcadas "Depois" no CSV entrarem no ar */
    showStationsComingLater: false,
    /** Depoimentos provisórios (inventados para o desenho da seção): nunca aparecem no site de produção.
        Quando houver depoimentos reais em src/data/content.ts, troque por `true`. */
    showPlaceholderTestimonials: env !== 'production',
  },
} as const;

/** Prefixa caminhos de arquivos estáticos (imagens, logos) com o basePath. */
export function withBase(path: string): string {
  if (/^(https?:)?\/\//.test(path)) return path;
  return `${BASE_PATH}${path.startsWith('/') ? path : `/${path}`}`;
}

/** URL absoluta (canonical, OG, sitemap). Sempre com barra final. */
export function absoluteUrl(path = '/'): string {
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${p.endsWith('/') ? p : `${p}/`}`;
}

export function whatsappLink(message: string, to: 'commercial' | 'support' = 'commercial'): string {
  const number = to === 'commercial' ? site.contact.whatsappCommercial : site.contact.whatsappSupport;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
