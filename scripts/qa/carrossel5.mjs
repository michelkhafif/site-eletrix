// Fluidez do carrossel de prédios, com o processador 4x mais lento (ou a lentidão do 3º argumento). Mede, em cinco trocas:
// quadros apresentados e perdidos (trace do compositor), intervalo entre quadros na thread principal,
// tarefas longas, tempo de rasterização e de decodificação, cartões no DOM, largura da camada e peso das fotos.
// Uso: node scripts/qa/carrossel5.mjs [base-url] [repetições]
import { chromium } from 'playwright';

const base = (process.argv[2] || 'http://localhost:3001').replace(/\/$/, '');
const reps = Number(process.argv[3] || 3);
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || 'msedge', args: ['--enable-gpu', '--ignore-gpu-blocklist'] });
const median = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];

for (const [w, h, dpr, touch] of [[390, 844, 3, true], [1440, 900, 1, false]]) {
  const runs = [];
  for (let r = 0; r < reps; r++) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: touch, isMobile: touch });
    const page = await ctx.newPage();
    const photos = new Map();
    page.on('requestfinished', async (req) => {
      const m = req.url().match(/\/images\/((?:q-)?(?:predio|pinheiros-one-aerea|arquipeo-aerea|faria-lima)[^/]*)$/);
      if (m) photos.set(m[1], (await req.sizes()).responseBodySize);
    });
    await page.goto(base + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: Number(process.argv[4] || 4) });
    await page.evaluate(() => document.querySelector('.carousel').scrollIntoView({ block: 'center', behavior: 'instant' }));
    await page.waitForTimeout(2500);
    // pausa a passagem automática: só as trocas pedidas entram na conta
    await page.getByRole('button', { name: 'Pausar a passagem automática' }).click();
    await page.waitForTimeout(800);
    const events = [];
    cdp.on('Tracing.dataCollected', (d) => events.push(...d.value));
    await cdp.send('Tracing.start', { transferMode: 'ReportEvents', categories: 'devtools.timeline,disabled-by-default-devtools.timeline,disabled-by-default-devtools.timeline.frame,benchmark,cc' });
    await page.evaluate(() => {
      window.__f = []; window.__long = [];
      new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__long.push(e.duration))).observe({ type: 'longtask' });
      let last = performance.now(); window.__on = true;
      const tick = (t) => { window.__f.push(t - last); last = t; if (window.__on) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
    for (let i = 0; i < 5; i++) { // clique direto no botão: a busca do Playwright pelo papel entraria na conta de script
      await page.evaluate(() => document.querySelector('button[aria-label="Próximo prédio"]').click()); await page.waitForTimeout(900); }
    const dom = await page.evaluate(() => {
      window.__on = false;
      const track = document.querySelector('.carousel-track');
      return { f: window.__f.slice(1), long: window.__long, cards: track.children.length, imgs: track.querySelectorAll('img').length, layer: Math.round(track.scrollWidth) };
    });
    const done = new Promise((res) => cdp.once('Tracing.tracingComplete', res));
    await cdp.send('Tracing.end');
    await done;
    const sum = (names) => events.filter((e) => e.ph === 'X' && names.includes(e.name)).reduce((s, e) => s + (e.dur || 0), 0) / 1000;
    // um relatório por quadro do compositor
    const states = events.filter((e) => e.name === 'PipelineReporter' && e.ph === 'b').map((e) => e.args?.chrome_frame_reporter?.state || e.args?.frame_reporter?.state).filter(Boolean);
    const dropped = states.filter((s) => /DROPPED/.test(s)).length;
    const f = dom.f.sort((a, b) => a - b);
    runs.push({
      p50: f[Math.floor(f.length * 0.5)], p95: f[Math.floor(f.length * 0.95)], worst: f[f.length - 1],
      slow: (100 * f.filter((x) => x > 20).length) / f.length,
      long: dom.long.length, longMs: dom.long.reduce((s, x) => s + x, 0),
      frames: states.length, dropped: states.length ? (100 * dropped) / states.length : -1,
      raster: sum(['RasterTask']), decode: sum(['Decode Image', 'ImageDecodeTask', 'Decode LazyPixelRef']), script: sum(['FunctionCall', 'TimerFire', 'EventDispatch']), layout: sum(['Layout', 'UpdateLayoutTree']),
      cards: dom.cards, imgs: dom.imgs, layer: dom.layer, photos: photos.size, kb: [...photos.values()].reduce((s, x) => s + x, 0) / 1024,
    });
    await ctx.close();
  }
  const m = (k) => Math.round(median(runs.map((x) => x[k])) * 10) / 10;
  console.log(`\n== ${w} x ${h} @${dpr}x, processador ${process.argv[4] || 4}x (mediana de ${reps})`);
  console.log(`quadros na thread principal: mediano ${m('p50')} ms | 95% até ${m('p95')} ms | pior ${m('worst')} ms | acima de 20 ms ${m('slow')}%`);
  console.log(`compositor: ${m('frames')} quadros, perdidos ${m('dropped')}% | tarefas longas ${m('long')} (${m('longMs')} ms)`);
  console.log(`nas 5 trocas: rasterização ${m('raster')} ms | decodificação ${m('decode')} ms | script ${m('script')} ms | estilo e layout ${m('layout')} ms`);
  console.log(`DOM: ${m('cards')} cartões, ${m('imgs')} imagens, trilho de ${m('layer')} px | fotos baixadas ${m('photos')} (${m('kb')} KB)`);
}
await browser.close();
