// Capturas e gravações da rodada 5. Uso: node scripts/qa/telas5.mjs [base-url] [telas|videos|cenas]
//  telas:  home inteira, menu "Operações", gaveta e /contato/ em oito larguras
//  videos: a home rolando para baixo e depois para cima (celular e computador)
//  cenas:  folhas de quadros de cada cena descendo (linha de cima) e subindo (linha de baixo)
import { chromium } from 'playwright';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const base = (process.argv[2] || 'http://localhost:3001').replace(/\/$/, '');
const only = process.argv[3];
const out = 'qa/rodada-5';
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || 'msedge', args: ['--enable-gpu', '--ignore-gpu-blocklist'] });
const consent = () => { try { localStorage.setItem('eletrix-consentimento', JSON.stringify({ analytics: false, marketing: false, version: 1, date: new Date().toISOString() })); } catch {} };

async function context(w, h, extra = {}, answered = true) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 768, isMobile: w < 768, ...extra });
  if (answered) await ctx.addInitScript(consent);
  return ctx;
}
const glide = (page, y, ms = 450) => page.evaluate(async ([to, ms]) => {
  const from = scrollY, t0 = performance.now();
  await new Promise((r) => { const f = (t) => { const k = Math.min(1, (t - t0) / ms); scrollTo({ top: from + (to - from) * k, behavior: 'instant' }); k < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); });
}, [y, ms]);
const jpg = (buffer, file, width) => sharp(buffer).resize({ width, withoutEnlargement: true }).jpeg({ quality: 72, mozjpeg: true }).toFile(path.join(out, file));

if (!only || only === 'telas') {
  for (const [w, h] of [[360, 740], [390, 844], [430, 932], [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]]) {
    // página inteira no estado final (movimento reduzido: nada no meio do caminho)
    let ctx = await context(w, h, { reducedMotion: 'reduce' });
    let page = await ctx.newPage();
    for (const [route, name] of [['/', 'home'], ['/contato/', 'contato']]) {
      await page.goto(base + route, { waitUntil: 'networkidle' });
      const total = await page.evaluate(() => document.body.scrollHeight);
      for (let y = 0; y < total; y += h * 0.8) { await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y); await page.waitForTimeout(70); }
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      await page.waitForTimeout(900);
      await jpg(await page.screenshot({ fullPage: true }), `${name}-${w}.jpg`, Math.min(w, 1280));
    }
    await ctx.close();
    ctx = await context(w, h);
    page = await ctx.newPage();
    await page.goto(base + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);
    await jpg(await page.screenshot(), `primeira-tela-${w}.jpg`, Math.min(w, 1280));
    if (w >= 1024) {
      await page.getByRole('button', { name: 'Operações' }).click();
      await page.waitForTimeout(700);
      await jpg(await page.screenshot(), `menu-operacoes-${w}.jpg`, Math.min(w, 1280));
    } else {
      await page.getByRole('button', { name: 'Abrir menu' }).click();
      await page.waitForTimeout(500);
      await page.locator('#menu-mobile').getByRole('button', { name: 'Operações' }).click();
      await page.waitForTimeout(600);
      await jpg(await page.screenshot(), `gaveta-${w}.jpg`, w);
    }
    await ctx.close();
    console.log('telas', w);
  }
  // aviso de cookies e painel
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    const ctx = await context(w, h, {}, false);
    const page = await ctx.newPage();
    await page.goto(base + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2200);
    await jpg(await page.screenshot(), `cookies-aviso-${w}.jpg`, w);
    await page.getByRole('button', { name: 'Personalizar' }).click();
    await page.waitForTimeout(700);
    await jpg(await page.screenshot(), `cookies-painel-${w}.jpg`, w);
    await page.goto(base + '/nao-existe/', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Recusar' }).click().catch(() => {});
    await page.waitForTimeout(1500);
    await jpg(await page.screenshot({ fullPage: true }), `pagina-404-${w}.jpg`, w);
    await ctx.close();
  }
}

if (!only || only === 'videos') {
  for (const [w, h, name, size] of [[390, 844, 'celular', { width: 390, height: 844 }], [1440, 900, 'computador', { width: 960, height: 600 }]]) {
    const tmp = path.join(out, `.video-${name}`);
    const ctx = await context(w, h, { recordVideo: { dir: tmp, size } });
    const page = await ctx.newPage();
    await page.goto(base + '/', { waitUntil: 'networkidle' });
    await page.mouse.move(2, h / 2);
    await page.waitForTimeout(3000);
    const roll = (dir, speed) => page.evaluate(async ([dir, speed]) => {
      const end = () => document.documentElement.scrollHeight - innerHeight;
      await new Promise((done) => { let last = performance.now(), y = scrollY; const step = (t) => { y += dir * Math.min(t - last, 50) * speed; last = t; scrollTo({ top: y, behavior: 'instant' }); if (dir > 0 ? y < end() : y > 0) requestAnimationFrame(step); else done(); }; requestAnimationFrame(step); });
    }, [dir, speed]);
    await roll(1, w < 700 ? 0.55 : 0.5);
    await page.waitForTimeout(1500);
    await roll(-1, w < 700 ? 0.75 : 0.7);
    await page.waitForTimeout(1000);
    await ctx.close();
    const [file] = fs.readdirSync(tmp);
    fs.renameSync(path.join(tmp, file), path.join(out, `rolagem-${name}-descendo-e-subindo.webm`));
    fs.rmSync(tmp, { recursive: true, force: true });
    console.log('video', name, Math.round(fs.statSync(path.join(out, `rolagem-${name}-descendo-e-subindo.webm`)).size / 1024), 'KB');
  }
}

if (!only || only === 'cenas') {
  for (const [w, h, label, tw] of [[1440, 900, 'computador', 360], [390, 844, 'celular', 220]]) {
    const ctx = await context(w, h);
    const page = await ctx.newPage();
    await page.goto(base + '/', { waitUntil: 'networkidle' });
    await page.mouse.move(2, h / 2);
    await page.waitForTimeout(2600);
    const scenes = await page.evaluate(() => [...document.querySelectorAll('[data-scene]')].map((e, i) => ({ i, name: e.dataset.scene })).filter((s) => s.name !== 'marquee'));
    const seen = {};
    for (const s of scenes) {
      const name = s.name + ((seen[s.name] = (seen[s.name] || 0) + 1) > 1 ? seen[s.name] : '');
      const top = await page.evaluate((i) => document.querySelectorAll('[data-scene]')[i].getBoundingClientRect().top + scrollY, s.i);
      const stops = s.name === 'hero' ? [0, 0.2, 0.4, 0.6].map((f) => top + f * h) : [0.95, 0.72, 0.5, 0.28, 0.06].map((f) => top - f * h);
      if (s.name !== 'hero') { await glide(page, Math.max(0, top - 1.35 * h)); await page.waitForTimeout(500); }
      const rows = [[], []];
      for (const [row, list] of [stops, [...stops].reverse()].entries()) {
        for (const y of list) { await glide(page, Math.max(0, y)); await page.waitForTimeout(1300); rows[row].push(await sharp(await page.screenshot()).resize(tw).toBuffer()); }
      }
      const th = (await sharp(rows[0][0]).metadata()).height;
      const cols = rows[0].length;
      await sharp({ create: { width: cols * (tw + 6) - 6, height: 2 * th + 14, channels: 3, background: '#e0115f' } })
        .composite(rows.flatMap((row, r) => row.map((input, c) => ({ input, left: c * (tw + 6), top: r * (th + 14) }))))
        .jpeg({ quality: 70, mozjpeg: true }).toFile(path.join(out, `cena-${name}-${label}.jpg`));
      console.log('cena', name, label);
    }
    await ctx.close();
  }
}
await browser.close();
