/**
 * Testes permanentes de SEO. Rodar depois do build (lê src/data/pages.json e a saída em out/):
 * títulos e descrições, um H1 por página, canônicas, JSON-LD, sitemap, menu, texto escondido e páginas órfãs.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'out');
const SITE = 'https://eletrix.mobi';
const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';
const pages = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/pages.json'), 'utf8'));
const errors = [];
const fail = (page, msg) => errors.push(`${page}: ${msg}`);

// título pedido pelo dono, acima do limite de propósito
const LONG_TITLES = ['/eletrix-hub/'];
// itens do menu sem página própria: continuam levando à seção da home
const HOME_ANCHORS = ['/#painel', '/#estacoes', '/#portfolio'];

const seen = { title: new Map(), description: new Map() };
for (const [p, m] of Object.entries(pages)) {
  if (m.title.length > 60 && !LONG_TITLES.includes(p)) fail(p, `title com ${m.title.length} caracteres (máximo 60)`);
  if (m.description.length < 140 || m.description.length > 160) fail(p, `description com ${m.description.length} caracteres (140 a 160)`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(m.updated || '')) fail(p, 'sem data "updated"');
  for (const k of ['title', 'description']) {
    if (seen[k].has(m[k])) fail(p, `${k} repetido de ${seen[k].get(m[k])}`);
    seen[k].set(m[k], p);
  }
}

if (!fs.existsSync(OUT)) { console.error('Pasta out/ não encontrada: rode o build antes.'); process.exit(1); }
const file = (p) => path.join(OUT, p, 'index.html');
const unescape = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;/g, "'");
const links = (html) => [...html.matchAll(/<a\b[^>]*?\shref="([^"]*)"/g)].map((m) => {
  const h = unescape(m[1]);
  return BASE && h.startsWith(`${BASE}/`) ? h.slice(BASE.length) : h;
});

const REQUIRED = {
  Organization: ['name', 'url', 'logo'], WebSite: ['name', 'url'], Service: ['name', 'description', 'provider'],
  BreadcrumbList: ['itemListElement'], FAQPage: ['mainEntity'], SoftwareApplication: ['name', 'operatingSystem'],
  Article: ['headline', 'author', 'datePublished', 'dateModified', 'image'],
};

const inbound = new Map(Object.keys(pages).map((p) => [p, new Set()]));
for (const p of Object.keys(pages)) {
  if (!fs.existsSync(file(p))) { fail(p, 'não foi gerada em out/'); continue; }
  const html = fs.readFileSync(file(p), 'utf8');
  const body = html.replace(/<script[\s\S]*?<\/script>/g, '');

  const h1 = body.match(/<h1\b[^>]*>/g) || [];
  if (h1.length !== 1) fail(p, `${h1.length} H1`);
  else if (/sr-only|\shidden/.test(h1[0])) fail(p, 'H1 escondido');
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (canonical !== `${SITE}${p}`) fail(p, `canônica ${canonical}`);
  if (/<meta name="robots" content="noindex/.test(html) && process.env.NEXT_PUBLIC_SITE_ENV === 'production') fail(p, 'noindex em produção');

  for (const [, raw] of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    let data;
    try { data = JSON.parse(raw); } catch { fail(p, 'JSON-LD que não é JSON'); continue; }
    for (const node of [data].flat()) {
      if (node['@context'] !== 'https://schema.org') fail(p, 'JSON-LD sem @context');
      const types = [node['@type']].flat();
      if (!types[0]) fail(p, 'JSON-LD sem @type');
      for (const t of types) for (const key of REQUIRED[t] || []) if (!node[key] || node[key].length === 0) fail(p, `JSON-LD ${t} sem ${key}`);
      if (types.includes('Service') && /"(offers|price)"/.test(JSON.stringify(node))) fail(p, 'Service com preço');
      if (types.includes('WebSite') && p !== '/') fail(p, 'WebSite fora da home');
      if (types.includes('BreadcrumbList')) for (const i of node.itemListElement) if (!i.name || !i.position) fail(p, 'item de breadcrumb incompleto');
    }
  }

  // texto para robô: estilo que esconde um bloco com texto
  for (const [, text] of body.matchAll(/style="[^"]*(?:display:\s*none|visibility:\s*hidden|(?:left|text-indent):\s*-\d{3,}px)[^"]*"[^>]*>([^<]{80,})</g)) fail(p, `texto escondido: ${text.slice(0, 50)}`);

  const header = body.match(/<header\b[\s\S]*?<\/header>/)?.[0] || '';
  for (const h of links(header)) {
    // o botão "Fale com a Eletrix" leva o contexto da página ao formulário; a canônica do contato é sem parâmetros
    if (!h.startsWith('/') || HOME_ANCHORS.includes(h) || h.startsWith('/contato/?')) continue;
    if (/[?#]/.test(h)) fail(p, `menu aponta para âncora ou parâmetro: ${h}`);
    else if (!pages[h]) fail(p, `menu aponta para página que não existe: ${h}`);
  }

  for (const h of links(body)) {
    const target = h.split(/[?#]/)[0];
    if (target !== p && inbound.has(target)) inbound.get(target).add(p);
  }
}

for (const [p, from] of inbound) {
  if (p !== '/' && from.size === 0) fail(p, 'página órfã');
  if (/^\/guias\/./.test(p) && from.size < 3) fail(p, `artigo com só ${from.size} página(s) apontando (mínimo 3)`);
}

const sitemap = path.join(OUT, 'sitemap.xml');
if (fs.existsSync(sitemap)) {
  const locs = [...fs.readFileSync(sitemap, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE, ''));
  for (const l of locs) if (/[?#]/.test(l) || !fs.existsSync(file(l))) fail(l, 'URL do sitemap sem página');
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(path.join(dir, d.name)) : d.name === 'index.html' ? [dir] : []));
  for (const dir of walk(OUT)) {
    const p = `/${path.relative(OUT, dir).split(path.sep).join('/')}/`.replace('//', '/');
    const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
    if (!/noindex|http-equiv="refresh"/.test(html) && !locs.includes(p)) fail(p, 'página indexável fora do sitemap');
  }
} else if (process.env.NEXT_PUBLIC_SITE_ENV === 'production') fail('sitemap.xml', 'não encontrado');

for (const e of errors) console.log(e);
console.log(errors.length ? `${errors.length} problema(s)` : `SEO ok em ${Object.keys(pages).length} páginas`);
process.exit(errors.length ? 1 : 0);
