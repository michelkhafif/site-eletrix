// Capturas da rodada 4: home inteira, menu do celular (até 1023 px) ou menu Soluções, /sobre/,
// seções #vaga e #it-41 e o carrossel do app, em 360, 390, 768, 1024, 1280, 1440 e 1920 px;
// as quatro opções de fundo (A-20); sequências de quadros da cobrinha, do carrossel do app e da home rolando.
// Uso: node scripts/qa/telas4.mjs [base-url] [base-anterior] [pasta]
import { chromium } from 'playwright';
import sharp from 'sharp';
import fs from 'node:fs';

const base = (process.argv[2] || 'http://localhost:3001').replace(/\/$/, '');
const before = process.argv[3]?.replace(/\/$/, '');
const out = process.argv[4] || 'qa/rodada-4';
fs.mkdirSync(out, { recursive: true });
const sizes = [[360, 740], [390, 844], [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]];
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || 'msedge' });
const jpg = { type: 'jpeg', quality: 76 };

async function open(w, h, extra = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 1024, isMobile: w < 768, ...extra });
  await ctx.addInitScript(() => sessionStorage.setItem('eletrix-wa-balao', '1'));
  return { ctx, page: await ctx.newPage() };
}
const label = (text, w) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="26"><rect width="${w}" height="26" fill="#10b7ff"/><text x="8" y="18" font-family="Arial" font-size="14" font-weight="700" fill="#04101d">${text}</text></svg>`);
/** Folha de quadros: itens {buf, text}, em colunas. */
async function sheet(items, cols, cw, file) {
  const parts = [];
  for (const i of items) { const b = await sharp(i.buf).resize(cw).toBuffer(); parts.push({ b, h: (await sharp(b).metadata()).height, text: i.text }); }
  const rh = Math.max(...parts.map((p) => p.h)) + 34;
  await sharp({ create: { width: cols * (cw + 8), height: Math.ceil(parts.length / cols) * rh, channels: 3, background: '#e2e5ea' } })
    .composite(parts.flatMap((p, i) => [{ input: label(p.text, cw), left: (i % cols) * (cw + 8), top: Math.floor(i / cols) * rh }, { input: p.b, left: (i % cols) * (cw + 8), top: Math.floor(i / cols) * rh + 26 }]))
    .jpeg({ quality: 80 }).toFile(file);
}

/** Rola a página inteira para tudo entrar em cena, e volta ao topo. */
async function settle(page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += innerHeight * 0.6) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 110)); }
    for (const i of document.images) { i.loading = 'eager'; await i.decode().catch(() => {}); }
    await document.fonts.ready;
    scrollTo({ top: 0, behavior: 'instant' });
  });
  await page.waitForTimeout(2800);
}
async function full(page, path, file, w) {
  await page.goto(base + path, { waitUntil: 'networkidle' });
  await settle(page);
  await page.evaluate(() => {
    document.querySelector('.wa-float')?.style.setProperty('display', 'none'); // fixo: apareceria no meio da página inteira
    window.dispatchEvent(new CustomEvent('led:seek', { detail: 5.6 }));
    document.getAnimations().filter((a) => a.animationName === 'marquee').forEach((a, i) => { a.pause(); a.currentTime = 7000 + i * 900; });
    document.querySelectorAll('.journey').forEach((j) => { delete j.dataset.armed; j.querySelectorAll('path').forEach((p) => (p.style.strokeDashoffset = '0')); });
  });
  await page.waitForTimeout(300);
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  if (height <= 15000) return page.screenshot({ path: file, fullPage: true, ...jpg });
  const parts = [];
  for (let y = 0; y < height; y += 6000) parts.push({ top: y, input: await page.screenshot({ fullPage: true, clip: { x: 0, y, width: w, height: Math.min(6000, height - y) } }) });
  await sharp({ create: { width: w, height, channels: 3, background: '#050b14' } }).composite(parts.map((p) => ({ input: p.input, left: 0, top: p.top }))).jpeg({ quality: 76 }).toFile(file);
}
const toSection = async (page, sel, offset = 72) => {
  await page.evaluate(([s, o]) => { const e = document.querySelector(s); scrollTo({ top: e.getBoundingClientRect().top + scrollY - o, behavior: 'instant' }); }, [sel, offset]);
  await page.waitForTimeout(1800);
};

for (const [w, h] of sizes) {
  const { ctx, page } = await open(w, h);
  await full(page, '/', `${out}/home-${w}.jpg`, w);
  await full(page, '/sobre/', `${out}/sobre-${w}.jpg`, w);
  await page.goto(base + '/', { waitUntil: 'networkidle' }); await settle(page);
  for (const id of ['vaga', 'it-41']) await page.locator(`#${id}`).screenshot({ path: `${out}/${id}-${w}.jpg`, ...jpg, style: 'header,.wa-float{visibility:hidden}' });
  await toSection(page, '#app-t', w >= 1024 ? 260 : 700);
  await page.screenshot({ path: `${out}/app-${w}.jpg`, ...jpg });
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(600);
  if (w < 1024) {
    await page.getByRole('button', { name: 'Abrir menu' }).click(); await page.waitForTimeout(800);
    await page.screenshot({ path: `${out}/menu-mobile-${w}.jpg`, ...jpg });
    await page.locator('.drawer-panel').getByRole('button', { name: 'Soluções' }).click(); await page.waitForTimeout(500);
    await page.screenshot({ path: `${out}/menu-mobile-solucoes-${w}.jpg`, ...jpg });
  } else {
    await page.getByRole('button', { name: 'Soluções', exact: true }).click(); await page.waitForTimeout(800);
    await page.screenshot({ path: `${out}/menu-solucoes-${w}.jpg`, ...jpg });
  }
  console.log(w, 'ok');
  await ctx.close();
}

/* primeira tela do celular nas alturas do A-10 */
{
  const items = [];
  for (const [w, h] of [[360, 640], [375, 667], [390, 844], [412, 915], [430, 932], [390, 664]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    await page.goto(base + '/', { waitUntil: 'networkidle' }); await page.waitForTimeout(3600);
    items.push({ buf: await page.screenshot(), text: `${w} x ${h}` });
    await ctx.close();
  }
  await sheet(items, 6, 300, `${out}/hero-primeira-tela.jpg`);
}

/* A-20: quatro caminhos de fundo aplicados em "Qual é o seu caso?" */
{
  const light = '.case-card{background:#fff!important;border:1px solid #dfe4ea} .case-card h3{color:#0a1220!important} .case-card p{color:#066a9b!important} .case-card ul,.case-card ul a{color:#0a1220!important} .case-card>div>span:first-child{display:none}';
  const photo = fs.readFileSync('public/images/hub-garagem-1280.jpg').toString('base64');
  const options = [
    ['1-branco-e-marinho', `#solucoes{background:#fff!important} ${light} .case-card{box-shadow:none!important}`],
    ['2-luz-e-profundidade', `#solucoes{background:radial-gradient(900px 500px at 20% 0,#fff,transparent 70%),linear-gradient(180deg,#eef0f3,#e4e8ed)!important} ${light}`],
    ['3-cartoes-escuros-escolhido', ''],
    ['4-foto-de-fundo', `#solucoes{background:linear-gradient(rgba(5,11,20,.82),rgba(5,11,20,.88)),url(data:image/jpeg;base64,${photo}) center/cover!important} #solucoes h2{color:#fff} #solucoes header p{color:#c3cfe0}`],
  ];
  const items = [];
  for (const [name, css] of options) {
    const { ctx, page } = await open(1440, 900, { reducedMotion: 'reduce' });
    await page.goto(base + '/', { waitUntil: 'networkidle' });
    if (css) await page.addStyleTag({ content: css });
    await toSection(page, '#solucoes');
    const buf = await page.locator('#solucoes').screenshot({ style: 'header,.wa-float{visibility:hidden}' });
    await sharp(buf).jpeg({ quality: 82 }).toFile(`${out}/fundos-${name}.jpg`);
    items.push({ buf, text: name.replace(/-/g, ' ') });
    await ctx.close();
  }
  if (before) {
    const { ctx, page } = await open(1440, 900, { reducedMotion: 'reduce' });
    await page.goto(before + '/', { waitUntil: 'networkidle' }); await toSection(page, '#solucoes');
    items.unshift({ buf: await page.locator('#solucoes').screenshot({ style: 'header,.wa-float{visibility:hidden}' }), text: 'antes (azul claro)' });
    await ctx.close();
  }
  await sheet(items, 3, 620, `${out}/fundos-comparacao.jpg`);
}

/* cobrinha: a emenda da volta, antes e depois, em tempo real (um quadro a cada 400 ms) */
for (const [name, url] of [['antes', before], ['depois', base]]) {
  if (!url) continue;
  const { ctx, page } = await open(1440, 900);
  await page.goto(url + '/', { waitUntil: 'networkidle' });
  await page.addStyleTag({ content: '.hero .pointer-events-auto, header, .wa-float { visibility: hidden !important } .hero h1 * { visibility: hidden !important }' });
  await page.waitForTimeout(name === 'antes' ? 8200 : 8000);
  const items = [], t0 = Date.now();
  for (let i = 0; i < 15; i++) { items.push({ buf: await page.locator('.hero-media').screenshot(), text: `${name} +${((Date.now() - t0) / 1000).toFixed(1)} s` }); await page.waitForTimeout(330); }
  await sheet(items, 5, 300, `${out}/cobrinha-emenda-${name}.jpg`);
  await ctx.close();
}

/* carrossel do app: quadros de uma troca (desktop e celular) */
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const { ctx, page } = await open(w, h);
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await toSection(page, '.app-stage', w >= 1024 ? 120 : 76);
  const box = await page.locator('.app-stage').boundingBox();
  const clip = { x: Math.max(0, box.x - 20), y: Math.max(0, box.y - 10), width: Math.min(w, box.width + 40), height: Math.min(h - Math.max(0, box.y - 10), box.height + 20) };
  const items = [{ buf: await page.screenshot({ clip }), text: 'antes da troca' }];
  await page.getByRole('button', { name: 'Próxima tela' }).click();
  const t0 = Date.now();
  for (let i = 0; i < 9; i++) { const t = Date.now() - t0; items.push({ buf: await page.screenshot({ clip }), text: `+${t} ms` }); await page.waitForTimeout(60); }
  await sheet(items, 5, w >= 1024 ? 340 : 260, `${out}/app-quadros-${w}.jpg`);
  await ctx.close();
}

/* a home rolando, quadro a quadro (direção de movimento, M-8) */
for (const [w, h, cols, cw] of [[1440, 900, 4, 420], [390, 844, 8, 220]]) {
  const { ctx, page } = await open(w, h);
  await page.goto(base + '/', { waitUntil: 'networkidle' }); await page.waitForTimeout(250);
  const items = [{ buf: await page.screenshot(), text: 'abertura' }];
  await page.waitForTimeout(2200);
  const height = await page.evaluate(() => document.body.scrollHeight);
  const step = Math.round(h * 0.62);
  let n = 0;
  for (let y = step; y < height - h; y += step) {
    await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y);
    await page.waitForTimeout(260); // no meio das entradas
    items.push({ buf: await page.screenshot(), text: `${++n}: ${y}px` });
  }
  const per = cols * 4;
  for (let i = 0; i < items.length; i += per) await sheet(items.slice(i, i + per), cols, cw, `${out}/rolagem-${w}-${i / per + 1}.jpg`);
  await ctx.close();
}
await browser.close();
console.log('capturas em', out);
