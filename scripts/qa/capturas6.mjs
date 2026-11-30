// Capturas da rodada 6: a home e as páginas principais em oito larguras (movimento reduzido, para sair o estado
// final) e todas as páginas em 390 e 1440 px. Também acusa rolagem lateral, imagens quebradas e erros de console.
// Uso: node scripts/qa/capturas6.mjs [base-url] [pasta]
import { chromium } from 'playwright';
import sharp from 'sharp';
import fs from 'node:fs';

const base = (process.argv[2] || 'http://localhost:3001').replace(/\/$/, '');
const out = process.argv[3] || 'qa/rodada-6';
const pages = Object.keys(JSON.parse(fs.readFileSync('src/data/pages.json', 'utf8')));
const main = ['/', '/contato/', '/eletrix-hub/', '/adequacao-it-41/', '/sobre/', '/parceiros/', '/guias/it-41-carregador-veicular/'];
const widths = [360, 390, 430, 768, 1024, 1280, 1440, 1920];
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || 'msedge' });
const problems = [];
fs.mkdirSync(`${out}/larguras`, { recursive: true });
fs.mkdirSync(`${out}/paginas`, { recursive: true });
const name = (p) => (p === '/' ? 'home' : p.replace(/^\/|\/$/g, '').replace(/\//g, '--'));

for (const w of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 768 ? 844 : 900 }, hasTouch: w < 768, isMobile: w < 768, reducedMotion: 'reduce' });
  await ctx.addInitScript(() => { try { localStorage.setItem('eletrix-consentimento', JSON.stringify({ analytics: false, marketing: false, version: 1, date: new Date().toISOString() })); } catch {} });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => problems.push(`${w} ${page.url()} ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') problems.push(`${w} ${page.url()} ${m.text()}`); });
  for (const p of [...(w === 390 || w === 1440 ? [...pages, '/nao-existe/'] : main)]) {
    await page.goto(base + p, { waitUntil: 'networkidle' });
    await page.evaluate(async () => {
      document.querySelectorAll('img[loading="lazy"]').forEach((i) => { i.loading = 'eager'; });
      for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 40)); }
      scrollTo({ top: 0, behavior: 'instant' });
      await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
    });
    await page.waitForTimeout(250);
    const m = await page.evaluate(() => ({
      x: document.documentElement.scrollWidth - innerWidth,
      broken: [...document.images].filter((i) => i.getClientRects().length && i.complete && !i.naturalWidth).map((i) => i.src),
      // texto cortado: caixa com corte escondido menor que o conteúdo
      clipped: [...document.querySelectorAll('h1, h2, h3, h4, p, a, button, li, span')].filter((e) => {
        if (!e.getClientRects().length || e.closest('.sr-only, [aria-hidden="true"], .marquee, .rail, .app-stage, .drawer, [inert]')) return false;
        if (getComputedStyle(e).visibility === 'hidden') return false;
        const s = getComputedStyle(e);
        return (s.overflowX !== 'visible' && e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 4) || e.getBoundingClientRect().right > innerWidth + 1;
      }).map((e) => `${e.tagName} ${e.textContent.trim().slice(0, 40)}`),
    }));
    if (m.x > 0) problems.push(`${w} ${p}: rolagem lateral de ${m.x}px`);
    if (m.broken.length) problems.push(`${w} ${p}: imagem quebrada ${m.broken[0]}`);
    if (m.clipped.length) problems.push(`${w} ${p}: texto cortado ou fora da tela: ${[...new Set(m.clipped)].slice(0, 4).join(' | ')}`);
    const shot = await page.screenshot({ fullPage: true });
    const dir = main.includes(p) ? `${out}/larguras/${name(p)}-${w}.jpg` : `${out}/paginas/${name(p)}-${w}.jpg`;
    const meta = await sharp(shot).metadata();
    await sharp(shot).resize({ width: Math.min(meta.width, w < 768 ? w : 1000) }).jpeg({ quality: 62, mozjpeg: true }).toFile(dir);
  }
  console.log('capturas', w);
  await ctx.close();
}
await browser.close();
const relevant = [...new Set(problems)].filter((p) => !/nao-existe.*(404|Failed to load)|status of 404/.test(p));
console.log(relevant.length ? relevant.slice(0, 40).join('\n') : 'sem rolagem lateral, imagens quebradas, textos cortados ou erros de console');
