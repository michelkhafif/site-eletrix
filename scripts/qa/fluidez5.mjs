// Fluidez da home inteira, descendo e subindo, com o processador normal e 4x mais lento (B-6.3). A rolagem é um
// gesto feito pelo próprio navegador (como a roda do mouse), e o que se mede é:
//  - quadros apresentados e perdidos pelo compositor;
//  - ritmo da thread principal (onde as cenas calculam) e tarefas longas.
// Uso: node scripts/qa/fluidez5.mjs [base-url] [repetições] [lentidão: 1 ou 4]. Rode com a máquina sem outras tarefas.
import { chromium } from 'playwright';

const base = (process.argv[2] || 'http://localhost:3001').replace(/\/$/, '');
const reps = Number(process.argv[3] || 3);
const rate = Number(process.argv[4] || 4);
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || 'msedge', args: ['--enable-gpu', '--ignore-gpu-blocklist'] });
const median = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];

for (const [w, h, touch] of [[390, 844, true], [1440, 900, false]]) {
  const runs = { descendo: [], subindo: [] };
  for (let r = 0; r < reps; r++) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
    const page = await ctx.newPage();
    await page.goto(base + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2800);
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate });
    for (const dir of ['descendo', 'subindo']) {
      const events = [];
      const collect = (d) => events.push(...d.value);
      cdp.on('Tracing.dataCollected', collect);
      await cdp.send('Tracing.start', { transferMode: 'ReportEvents', categories: 'benchmark,cc,devtools.timeline,disabled-by-default-devtools.timeline.frame' });
      await page.evaluate(() => {
        window.__f = []; window.__long = []; window.__on = true;
        window.__po = new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__long.push(e.duration)));
        window.__po.observe({ type: 'longtask' });
        let last = performance.now();
        const tick = (t) => { window.__f.push(t - last); last = t; if (window.__on) requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
      });
      const total = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      const left = dir === 'descendo' ? total - (await page.evaluate(() => scrollY)) : await page.evaluate(() => scrollY);
      await cdp.send('Input.synthesizeScrollGesture', { x: Math.round(w / 2), y: Math.round(h / 2), yDistance: dir === 'descendo' ? -left : left, speed: 1100, gestureSourceType: 'mouse', preventFling: true }); // o gesto de toque simulado não rola a página emulada
      await page.waitForTimeout(600);
      const main = await page.evaluate(() => { window.__on = false; window.__po.disconnect(); return { f: window.__f.slice(1), long: window.__long, y: Math.round(scrollY) }; });
      const done = new Promise((res) => cdp.once('Tracing.tracingComplete', res));
      await cdp.send('Tracing.end');
      await done;
      cdp.off('Tracing.dataCollected', collect);
      const states = events.filter((e) => e.name === 'PipelineReporter' && e.ph === 'b').map((e) => e.args?.chrome_frame_reporter?.state || e.args?.frame_reporter?.state).filter(Boolean);
      const count = (re) => states.filter((s) => re.test(s)).length;
      const f = main.f.sort((a, b) => a - b);
      runs[dir].push({
        frames: states.length, dropped: states.length ? (100 * count(/DROPPED/)) / states.length : -1, partial: states.length ? (100 * count(/PARTIAL/)) / states.length : -1,
        p95: f[Math.floor(f.length * 0.95)], slow: (100 * f.filter((x) => x > 34).length) / f.length, late: (100 * f.filter((x) => x > 20).length) / f.length, long: main.long.length, worst: Math.max(0, ...main.long), y: main.y,
      });
    }
    await ctx.close();
  }
  console.log(`\n== ${w} x ${h}, gesto de rolagem do navegador, processador ${rate}x (mediana de ${reps})`);
  for (const [dir, list] of Object.entries(runs)) {
    const m = (k) => Math.round(median(list.map((x) => x[k])) * 10) / 10;
    console.log(`${dir.padEnd(9)} compositor: ${m('frames')} quadros, perdidos ${m('dropped')}%, parciais ${m('partial')}% | thread principal: 95% até ${m('p95')} ms, acima de 20 ms ${m('late')}%, acima de 34 ms ${m('slow')}% | tarefas longas ${m('long')} (maior ${m('worst')} ms) | terminou em y=${m('y')}`);
  }
}
await browser.close();
