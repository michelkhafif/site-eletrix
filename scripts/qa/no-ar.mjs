// Confere o site publicado (celular e computador): páginas, versão nova, imagens, console e menu.
// Uso: node scripts/qa/no-ar.mjs https://eletrix.mobi   (ou o endereço de teste)
import { chromium, devices } from 'playwright';

const base = (process.argv[2] || 'https://eletrix.mobi').replace(/\/$/, '');
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || 'msedge' });
const problems = [];
let passed = 0;
const ok = (cond, label, extra = '') => { if (cond) passed++; else problems.push(`${label} ${extra}`); };
const pages = ['/', '/contato/', '/eletrix-hub/', '/adequacao-it-41/', '/guias/it-41-carregador-veicular/', '/sobre/', '/parceiros/', '/politica-de-privacidade/'];

for (const [label, options] of [['celular', devices['Pixel 7']], ['computador', { viewport: { width: 1440, height: 900 } }]]) {
  const ctx = await browser.newContext(options);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => problems.push(`${label} erro: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) problems.push(`${label} console: ${m.text()}`); });
  page.on('response', (r) => { if (r.status() >= 400 && !/nao-existe/.test(r.url())) problems.push(`${label} ${r.status()} ${r.url()}`); });
  for (const p of pages) {
    const res = await page.goto(base + p, { waitUntil: 'networkidle' });
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 70)); } scrollTo({ top: 0, behavior: 'instant' }); });
    await page.waitForTimeout(900);
    const m = await page.evaluate(() => ({ h1: document.querySelectorAll('h1').length, broken: [...document.images].filter((i) => i.getClientRects().length && i.complete && !i.naturalWidth).length, x: document.documentElement.scrollWidth - innerWidth }));
    ok(res.status() === 200 && m.h1 === 1 && !m.broken && m.x <= 0, `${label} ${p}`, JSON.stringify({ status: res.status(), ...m }));
  }
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  const v = await page.evaluate(() => ({ link: document.querySelector('.hero-lift p a').textContent, screens: document.querySelectorAll('.app-slide').length, carousel: !!document.querySelector('.depth-glow') }));
  ok(v.link === 'Adequação à IT-41' && v.screens === 6 && v.carousel, `${label}: versão nova publicada`, JSON.stringify(v));
  if (label === 'celular') {
    await page.locator('button[data-menu-button]').tap(); await page.waitForTimeout(600);
    ok(await page.evaluate(() => document.querySelector('.drawer').dataset.open === 'true'), 'celular: menu abre no primeiro toque');
  }
  const lost = await page.goto(base + '/nao-existe-esta-pagina/', { waitUntil: 'networkidle' });
  ok(lost.status() === 404 && await page.getByRole('heading', { name: 'Essa página não está por aqui.' }).isVisible(), `${label}: página 404 da Eletrix`);
  await ctx.close();
}
await browser.close();
console.log(`${passed} verificações ok, ${problems.length} problema(s) em ${base}`);
for (const p of [...new Set(problems)]) console.log(' -', p);
process.exit(problems.length ? 1 : 0);
