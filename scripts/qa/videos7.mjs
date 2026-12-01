// Gravações e capturas da rodada 7. Uso: node scripts/qa/videos7.mjs [base-url]
// Painel rolando para baixo e para cima (celular e computador), quadros da passagem em seis larguras e o menu do
// celular abrindo em páginas internas.
import { chromium, devices } from 'playwright';
import fs from 'node:fs';

const base = (process.argv[2] || 'http://localhost:4301').replace(/\/$/, '');
const out = 'qa/rodada-7';
fs.mkdirSync(`${out}/menu`, { recursive: true });
fs.mkdirSync(`${out}/quadros`, { recursive: true });
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || 'msedge' });
const consented = () => { try { localStorage.setItem('eletrix-consentimento', JSON.stringify({ analytics: false, marketing: false, version: 1, date: new Date().toISOString() })); } catch {} };
const glide = (page, to, ms) => page.evaluate(([to, ms]) => new Promise((r) => {
  const from = scrollY, t0 = performance.now();
  const f = (t) => { const k = Math.min(1, (t - t0) / ms); scrollTo({ top: from + (to - from) * (k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2), behavior: 'instant' }); k < 1 ? requestAnimationFrame(f) : r(); };
  requestAnimationFrame(f);
}), [to, ms]);
const marks = (page) => page.evaluate(() => {
  const t = document.querySelector('.pn-trilho'), s = document.querySelector('.pn-palco');
  const top = t.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(s).top);
  return { top, run: t.offsetHeight - s.offsetHeight, h: innerHeight };
});

async function open(options, path = '/') {
  const ctx = await browser.newContext(options);
  await ctx.addInitScript(consented);
  const page = await ctx.newPage();
  await page.goto(base + path, { waitUntil: 'networkidle' });
  await page.mouse.move(3, 300);
  await page.waitForTimeout(1200);
  return { ctx, page };
}

// 1. vídeos
for (const [name, options] of [['celular', { ...devices['iPhone 13'], viewport: { width: 390, height: 744 }, deviceScaleFactor: 2 }], ['computador', { viewport: { width: 1440, height: 900 } }]]) {
  const size = options.viewport;
  const { ctx, page } = await open({ ...options, recordVideo: { dir: `${out}/tmp`, size } });
  const m = await marks(page);
  await glide(page, m.top - m.h * 1.5, 900); await page.waitForTimeout(900);
  const m2 = await marks(page);
  await glide(page, m2.top, 2600); await page.waitForTimeout(1400);
  for (const p of [0.2, 0.5, 0.8, 1]) { await glide(page, m2.top + m2.run * p, 1900); await page.waitForTimeout(1100); }
  await glide(page, m2.top + m2.run + m2.h * 0.8, 1500); await page.waitForTimeout(600);
  await glide(page, m2.top + m2.run * 0.5, 2000); await page.waitForTimeout(900);
  await glide(page, m2.top - m2.h * 1.1, 3200); await page.waitForTimeout(700);
  const video = page.video();
  await ctx.close();
  fs.renameSync(await video.path(), `${out}/painel-${name}.webm`);
  console.log('vídeo', name);
}

// 2. quadros da passagem
for (const [w, h] of [[360, 740], [390, 844], [768, 1024], [1024, 768], [1440, 900], [1920, 950]]) {
  const touch = w < 768;
  const { ctx, page } = await open({ viewport: { width: w, height: h }, isMobile: touch, hasTouch: touch, deviceScaleFactor: 1 });
  let m = await marks(page);
  await glide(page, m.top - m.h * 1.5, 700); await page.waitForTimeout(500);
  m = await marks(page);
  const stops = [-0.75, -0.5, -0.3, -0.1, 0.08, 0.31, 0.35, 0.5, 0.65, 0.69, 0.82, 0.97];
  for (const [i, p] of stops.entries()) {
    await glide(page, p < 0 ? m.top + m.h * p : m.top + m.run * p, 500); await page.waitForTimeout(800);
    await page.screenshot({ path: `${out}/quadros/${w}-${String(i).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 72 });
  }
  await ctx.close();
  console.log('quadros', w);
}

// 3. menu do celular abrindo em páginas internas
for (const path of ['/contato/', '/sobre/', '/parceiros/', '/adequacao-it-41/', '/guias/it-41-carregador-veicular/']) {
  const name = path.replace(/\//g, '') || 'home';
  for (const w of [360, 390]) {
    const { ctx, page } = await open({ viewport: { width: w, height: 780 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, path);
    await page.locator('[data-menu-button]').tap();
    await page.waitForTimeout(120);
    if (w === 390) await page.screenshot({ path: `${out}/menu/${name}-${w}-abrindo.jpg`, type: 'jpeg', quality: 76 });
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${out}/menu/${name}-${w}-aberto.jpg`, type: 'jpeg', quality: 76 });
    if (path === '/contato/' && w === 390) {
      await page.locator('#menu-mobile').getByRole('button', { name: 'Operações' }).tap(); await page.waitForTimeout(500);
      await page.screenshot({ path: `${out}/menu/operacoes-${w}.jpg`, type: 'jpeg', quality: 76 });
    }
    await ctx.close();
  }
}
{
  const { ctx, page } = await open({ ...devices['iPhone 13'], viewport: { width: 390, height: 744 }, recordVideo: { dir: `${out}/tmp`, size: { width: 390, height: 744 } } }, '/contato/');
  for (let i = 0; i < 3; i++) { await page.locator('[data-menu-button]').tap(); await page.waitForTimeout(900); await page.locator('.drawer button[data-menu-close]').tap(); await page.waitForTimeout(600); }
  await page.locator('[data-menu-button]').tap(); await page.waitForTimeout(700);
  await page.locator('#menu-mobile a:visible', { hasText: 'Sobre' }).tap(); await page.waitForTimeout(1500);
  await page.locator('[data-menu-button]').tap(); await page.waitForTimeout(900);
  await page.touchscreen.tap(20, 400); await page.waitForTimeout(700);
  const video = page.video();
  await ctx.close();
  fs.renameSync(await video.path(), `${out}/menu-celular.webm`);
}
fs.rmSync(`${out}/tmp`, { recursive: true, force: true });
await browser.close();
console.log('ok');
