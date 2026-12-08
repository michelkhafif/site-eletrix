import type { FaqItem } from '@/components/sections/FAQ';

export type Block =
  | { t: 'p'; text: string }
  | { t: 'h3'; text: string }
  | { t: 'ul'; items: string[] }
  | { t: 'ol'; items: string[] }
  | { t: 'callout'; title?: string; text: string; tone?: 'brand' | 'warn' }
  | { t: 'table'; caption: string; head: string[]; rows: string[][] };

export type GuideSection = { id: string; title: string; blocks: Block[] };

export type GroupId = 'carregar-em-casa' | 'condominio' | 'empresas-e-shoppings' | 'normas-e-seguranca' | 'uso-e-custo' | 'carro-eletrico-primeiros-passos';

export type Guide = {
  slug: string;
  href: string;
  title: string;
  kicker: string;
  summary: string;
  /** Resposta direta, nas primeiras linhas */
  lead: string;
  minutes: number;
  published: string;
  updated: string;
  /** Foto real do projeto; sem foto adequada, fica sem */
  image?: string;
  imageAlt?: string;
  group: GroupId;
  sections: GuideSection[];
  faq: FaqItem[];
  /** "Leia também": 2 a 3 artigos */
  related: string[];
  /** Páginas de serviço e artigos ligados ao tema */
  next: { href: string; title: string; text: string }[];
};

type Input = Omit<Guide, 'href' | 'published' | 'updated' | 'minutes' | 'kicker' | 'group'>;

const words = (g: Input) =>
  [g.lead, ...g.faq.flatMap((f) => [f.q, f.a]), ...g.sections.flatMap((s) => [s.title, ...s.blocks.flatMap((b) =>
    b.t === 'table' ? [...b.head, ...b.rows.flat()] : b.t === 'ul' || b.t === 'ol' ? b.items : [b.text])])]
    .join(' ').split(/\s+/).length;

/** Completa os artigos de um grupo: endereço, datas, rótulo e tempo de leitura. */
export const grupo = (group: GroupId, kicker: string, list: Input[]): Guide[] =>
  list.map((g) => ({ ...g, group, kicker, href: `/guias/${g.slug}/`, published: '2026-12-07', updated: '2026-12-07', minutes: Math.max(3, Math.round(words(g) / 200)) }));

/* atalhos de escrita */
export const p = (text: string): Block => ({ t: 'p', text });
export const h3 = (text: string): Block => ({ t: 'h3', text });
export const ul = (...items: string[]): Block => ({ t: 'ul', items });
export const ol = (...items: string[]): Block => ({ t: 'ol', items });
export const aviso = (title: string, text: string, tone?: 'brand' | 'warn'): Block => ({ t: 'callout', title, text, tone });
export const tabela = (caption: string, head: string[], rows: string[][]): Block => ({ t: 'table', caption, head, rows });
export const s = (id: string, title: string, ...blocks: Block[]): GuideSection => ({ id, title, blocks });
export const q = (question: string, answer: string): FaqItem => ({ q: question, a: answer });
