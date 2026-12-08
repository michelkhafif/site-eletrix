// Auditoria de SEO do build: rotas, título, H1, canonical, H2 e links de entrada por página.
//   node scripts/qa/auditoria8.mjs [pasta-do-build] [saida.md]
import fs from 'node:fs';
import path from 'node:path';

const dir = path.resolve(process.argv[2] || 'out');
const out = process.argv[3];
const sitemap = fs.readFileSync(path.join(dir, 'sitemap.xml'), 'utf8');
const pages = [...sitemap.matchAll(/<loc>https:\/\/[^/]+([^<]*)<\/loc>/g)].map((m) => m[1]);
const strip = (h) => h.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const data = {};
const inbound = new Map(pages.map((p) => [p, new Set()]));
for (const p of pages) {
  const html = fs.readFileSync(path.join(dir, p, 'index.html'), 'utf8');
  const header = html.match(/<header[\s\S]*?<\/header>/)?.[0] ?? '';
  data[p] = {
    title: html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '',
    description: html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '',
    h1: [...html.matchAll(/<h1[ >][\s\S]*?<\/h1>/g)].map((m) => strip(m[0])),
    canonical: html.match(/<link rel="canonical" href="([^"]*)"/)?.[1] ?? '',
    ld: [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => [JSON.parse(m[1])['@type']].flat().join('+')),
    headerLinks: [...header.matchAll(/href="([^"]+)"/g)].map((m) => m[1]),
  };
  for (const m of html.matchAll(/<a [^>]*href="(\/[^"#?]*)/g)) if (m[1] !== p && inbound.has(m[1])) inbound.get(m[1]).add(p);
}
const dupes = (key) => Object.entries(pages.reduce((m, p) => ((m[data[p][key]] ??= []).push(p), m), {})).filter(([, v]) => v.length > 1).map(([k, v]) => `"${k}": ${v.join(', ')}`);
const lines = [
  `# Auditoria de SEO (${pages.length} páginas do sitemap)`,
  '',
  `Links no cabeçalho da home (HTML estático): ${data['/'].headerLinks.map((h) => `\`${h}\``).join(', ')}`,
  '',
  '| Página | Título (caracteres) | H1 | Canonical ok | Descrição | JSON-LD | Páginas que apontam |',
  '|---|---|---|---|---|---|---|',
  ...pages.map((p) => { const d = data[p]; return `| ${p} | ${d.title} (${d.title.length}) | ${d.h1.length}: ${d.h1[0] ?? ''} | ${d.canonical.endsWith(p) ? 'sim' : d.canonical} | ${d.description.length} | ${d.ld.join(', ')} | ${inbound.get(p).size} |`; }),
  '',
  `Títulos repetidos: ${dupes('title').join(' / ') || 'nenhum'}`,
  `Descrições repetidas: ${dupes('description').join(' / ') || 'nenhuma'}`,
  `Páginas com menos de 3 páginas apontando: ${pages.filter((p) => inbound.get(p).size < 3).map((p) => `${p} (${inbound.get(p).size})`).join(', ') || 'nenhuma'}`,
];
if (out) { fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, lines.join('\n') + '\n'); }
console.log(lines.join('\n'));
