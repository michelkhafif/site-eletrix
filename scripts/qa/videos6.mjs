// Gravações da rodada 6: a home descendo e subindo (celular e computador) e o carrossel de prédios sendo
// arrastado no celular. Uso: node scripts/qa/videos6.mjs [base-url] [pasta]
import { chromium } from 'playwright';
import fs from 'node:fs';

const base = (process.argv[2] || 'http://localhost:3001').replace(/\/$/, '');
const out = process.argv[3] || 'qa/rodada-6';
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || 'msedge', args: ['--enable-gpu', '--ignore-gpu-blocklist'] });

async function record(name, { w, h, touch }, run) {
  const size = { width: w, height: h };
  const ctx = await browser.newContext({ viewport: size, hasTouch: touch, isMobile: touch, recordVideo: { dir: `${out}/tmp`, size } });
  await ctx.addInitScript(() => { try { localStorage.setItem('eletrix-consentimento', JSON.stringify({ analytics: false, marketing: false, version: 1, date: new Date().toISOString() })); } catch {} });
  const page = await ctx.newPage();
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2200);
  await run(page, ctx);
  const video = page.video();
  await ctx.close();
  fs.renameSync(await video.path(), `${out}/${name}.webm`);
  console.log(`${out}/${name}.webm`);
}

const scroll = (page, speed) => page.evaluate(async (speed) => {
  const go = async (to) => {
    const from = scrollY, ms = Math.abs(to - from) / speed * 1000, t0 = performance.now();
    await new Promise((r) => { const f = (t) => { const k = Math.min(1, (t - t0) / ms); scrollTo({ top: from + (to - from) * k, behavior: 'instant' }); k < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); });
  };
  await go(document.documentElement.scrollHeight - innerHeight);
  await new Promise((r) => setTimeout(r, 900));
  await go(0);
}, speed);

await record('home-computador', { w: 1440, h: 900, touch: false }, async (page) => { await page.mouse.move(3, 400); await page.waitForTimeout(1500); await scroll(page, 700); });
await record('home-celular', { w: 390, h: 844, touch: true }, async (page) => { await page.mouse.move(3, 400); await page.waitForTimeout(1500); await scroll(page, 750); });
await record('carrossel-predios-celular', { w: 390, h: 844, touch: true }, async (page, ctx) => {
  await page.mouse.move(3, 400); await page.waitForTimeout(1500);
  await page.evaluate(async () => { const to = document.querySelector('#portfolio').getBoundingClientRect().top + scrollY - 110, from = scrollY; for (let i = 1; i <= 40; i++) { scrollTo({ top: from + (to - from) * i / 40, behavior: 'instant' }); await new Promise((r) => requestAnimationFrame(r)); } });
  await page.waitForTimeout(4200); // passagem automática
  const cdp = await ctx.newCDPSession(page);
  const box = await page.locator('.carousel').boundingBox();
  const y = box.y + box.height / 2;
  const swipe = async (x0, x1, steps, ms, hold = 0) => {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y }] });
    for (let k = 1; k <= steps; k++) { await page.waitForTimeout(ms); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + (x1 - x0) * k / steps, y }] }); }
    if (hold) await page.waitForTimeout(hold);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  await swipe(300, 120, 40, 28, 300); await page.waitForTimeout(1500); // arraste lento, acompanhando o dedo
  await swipe(320, 60, 8, 16); await page.waitForTimeout(2000); // peteleco, com inércia
  await swipe(330, 30, 6, 12); await page.waitForTimeout(2000);
  await swipe(70, 330, 8, 16); await page.waitForTimeout(2000); // de volta
  await page.waitForTimeout(4500);
});
await browser.close();
fs.rmSync(`${out}/tmp`, { recursive: true, force: true });
