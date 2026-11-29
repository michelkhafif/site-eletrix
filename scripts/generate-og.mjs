/**
 * Imagens de compartilhamento (1200x630):
 * - og/eletrix.png: a padrão da marca (ícone do app à esquerda, frase principal à direita), desenhada no
 *   navegador com as fontes do site;
 * - uma por página de produto, guia e cidade: foto escurecida, logo ELETRIX, kicker azul e título.
 * Uso: npm run og  (depende de public/images, public/brand e src/data/pages.json; usa o Edge via Playwright)
 */
import sharp from 'sharp';
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const pages = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/pages.json'), 'utf8'));
const images = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/images.generated.json'), 'utf8'));
const outDir = path.join(ROOT, 'public', 'og');
fs.mkdirSync(outDir, { recursive: true });

const logoSvg = fs.readFileSync(path.join(ROOT, 'public/brand/eletrix-logo-escuro.svg'), 'utf8');
const logoInner = logoSvg.replace(/<\?xml[^>]*>/, '').replace(/<svg[^>]*>/, '').replace('</svg>', '');
const vb = logoSvg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function wrap(text, max) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > max) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
  }
  if (cur) lines.push(cur);
  return lines;
}

const slug = (p) => (p === '/' ? 'home' : p.replace(/^\/|\/$/g, '').replace(/\//g, '--'));

// a lista das páginas com a imagem padrão mora em src/lib/seo.ts (fonte única)
const seo = fs.readFileSync(path.join(ROOT, 'src/lib/seo.ts'), 'utf8');
const defaults = [...seo.match(/ogDefaultPages = \[([^\]]*)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
const own = Object.entries(pages).filter(([p]) => !defaults.includes(p));

async function defaultCard() {
  const data = (file, type) => `data:${type};base64,${fs.readFileSync(path.join(ROOT, file)).toString('base64')}`;
  const html = `<!doctype html><meta charset="utf-8"><style>
    @font-face { font-family: M; src: url(${data('src/fonts/manrope-latin-wght-normal.woff2', 'font/woff2')}); font-weight: 200 800; }
    * { margin: 0; box-sizing: border-box; }
    body { width: 1200px; height: 630px; overflow: hidden; background: #050b14; font-family: M, sans-serif; color: #fff; position: relative; }
    .luz { position: absolute; inset: 0; background: radial-gradient(620px 460px at 235px 315px, rgba(16,183,255,.24), transparent 70%), linear-gradient(115deg, #0a1628 0, #050b14 58%); }
    .fio { position: absolute; left: 0; right: 0; bottom: 0; height: 10px; background: linear-gradient(90deg, #0877ad, #10b7ff 45%, #8eddff); }
    main { position: relative; display: flex; align-items: center; gap: 64px; height: 620px; padding: 0 72px 0 84px; }
    img.icone { width: 300px; height: 300px; object-fit: contain; filter: drop-shadow(0 26px 40px rgba(0,0,0,.55)); flex: none; }
    .logo { height: 34px; display: block; margin-bottom: 30px; }
    h1 { font-size: 62px; line-height: 1.1; letter-spacing: -.028em; font-weight: 800; }
    h1 span { display: block; }
    h1 .dois { color: #4ccbff; margin-top: 14px; }
  </style>
  <div class="luz"></div><div class="fio"></div>
  <main>
    <img class="icone" src="${data('public/brand/icone-app.png', 'image/png')}" alt="">
    <div>
      <img class="logo" src="${data('public/brand/eletrix-logo-escuro.svg', 'image/svg+xml')}" alt="">
      <h1><span class="um">Rede de recarga para carros elétricos.</span><span class="dois">Do prédio à sua vaga.</span></h1>
    </div>
  </main>`;
  const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || 'msedge' });
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  const shot = await page.screenshot();
  await browser.close();
  await sharp(shot).png({ compressionLevel: 9, palette: true, quality: 90 }).toFile(path.join(outDir, 'eletrix.png'));
  console.log('og eletrix (padrão)');
}
await defaultCard();
// remove imagens de páginas que não existem mais ou que passaram a usar a padrão
for (const f of fs.readdirSync(outDir)) if (f !== 'eletrix.png' && !own.some(([p]) => `${slug(p)}.png` === f)) fs.rmSync(path.join(outDir, f));

for (const [p, m] of own) {
  const { headline, kicker, bg } = m.og;
  const info = images[bg];
  const file = path.join(ROOT, 'public/images', `${bg}-${info.fallback}.jpg`);
  const photo = await sharp(file).resize(1200, 630, { fit: 'cover', position: 'attention' }).toBuffer();
  const size = headline.length > 48 ? 54 : headline.length > 28 ? 64 : 76;
  const lines = wrap(headline, headline.length > 48 ? 24 : 20).slice(0, 4);
  const logoH = 34;
  const logoW = (vb[2] / vb[3]) * logoH;
  const svg = `<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#050B14" stop-opacity=".97"/><stop offset=".6" stop-color="#050B14" stop-opacity=".82"/><stop offset="1" stop-color="#050B14" stop-opacity=".35"/></linearGradient>
    <linearGradient id="b" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#050B14" stop-opacity=".7"/><stop offset=".5" stop-color="#050B14" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#g)"/><rect width="1200" height="630" fill="url(#b)"/>
  <rect x="72" y="72" width="40" height="3" fill="#10B7FF"/>
  <svg x="72" y="96" width="${logoW}" height="${logoH}" viewBox="${vb.join(' ')}">${logoInner}</svg>
  <text x="72" y="214" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="700" letter-spacing="3" fill="#10B7FF">${esc(kicker.toUpperCase())}</text>
  ${lines.map((l, i) => `<text x="72" y="${290 + i * (size * 1.1)}" font-family="Arial, Helvetica, sans-serif" font-size="${size}" font-weight="800" fill="#fff" letter-spacing="-1.5">${esc(l)}</text>`).join('\n  ')}
  <text x="72" y="570" font-family="Arial, Helvetica, sans-serif" font-size="24" fill="#A9B8CF">Carregando seu futuro</text>
  <text x="1128" y="570" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="700" fill="#fff">eletrix.mobi</text>
</svg>`;
  await sharp(photo).composite([{ input: Buffer.from(svg) }]).png({ compressionLevel: 9, palette: true, quality: 82 }).toFile(path.join(outDir, `${slug(p)}.png`));
  console.log('og', slug(p));
}
