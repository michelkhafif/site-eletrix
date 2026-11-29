// Fluidez com o processador 4x mais lento (M-6): intervalo entre quadros durante cada movimento e tempo de
// resposta aos cliques. Uso: node scripts/qa/fluidez.mjs [base-url]. Rode com a máquina sem outras tarefas.
import { chromium } from 'playwright';

const base = (process.argv[2] || 'http://localhost:3001').replace(/\/$/, '');
// com aceleração gráfica quando houver (o modo sem tela usa desenho por software e exagera o custo de pintura)
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || 'msedge', args: ['--enable-gpu', '--ignore-gpu-blocklist'] });

for (const [w, h, touch] of [[390, 844, true], [1440, 900, false]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
  const page = await ctx.newPage();
  await page.addInitScript(() => {
    window.__ev = [];
    new PerformanceObserver((l) => l.getEntries().forEach((e) => e.interactionId && window.__ev.push([e.name, e.duration]))).observe({ type: 'event', durationThreshold: 16, buffered: true });
  });
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2500);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  console.log(`\n== ${w} x ${h} (processador 4x mais lento)`);
  async function measure(label, action, ms) {
    await page.evaluate(() => { window.__f = []; let last = performance.now(); window.__on = true; const tick = (t) => { window.__f.push(t - last); last = t; if (window.__on) requestAnimationFrame(tick); }; requestAnimationFrame(tick); window.__ev.length = 0; });
    await action();
    await page.waitForTimeout(ms);
    const r = await page.evaluate(() => { window.__on = false; return { f: window.__f.slice(1), ev: window.__ev }; });
    const f = r.f.sort((a, b) => a - b);
    const q = (p) => Math.round(f[Math.min(f.length - 1, Math.floor(f.length * p))]);
    const slow = f.filter((x) => x > 33.5).length;
    const inp = r.ev.length ? Math.round(Math.max(...r.ev.map((e) => e[1]))) : null;
    console.log(`${label.padEnd(34)} quadros ${String(f.length).padStart(4)} | mediano ${q(0.5)} ms | 95% até ${q(0.95)} ms | pior ${q(1)} ms | acima de 33 ms: ${(100 * slow / f.length).toFixed(1)}%${inp ? ` | resposta ao clique ${inp} ms` : ''}`);
  }
  await measure('parado no hero (luz)', async () => {}, 4000);
  await measure('rolando a página inteira', async () => {
    await page.evaluate(async () => { const end = document.body.scrollHeight - innerHeight; const t0 = performance.now(); await new Promise((done) => { const step = (t) => { const y = Math.min(end, (t - t0) * 1.4); scrollTo({ top: y, behavior: 'instant' }); if (y < end) requestAnimationFrame(step); else done(); }; requestAnimationFrame(step); }); });
  }, 300);
  await page.evaluate(() => { document.querySelector('.app-stage').scrollIntoView({ block: 'center', behavior: 'instant' }); }); await page.waitForTimeout(1500);
  await measure('app: três trocas', async () => { for (let i = 0; i < 3; i++) { await page.getByRole('button', { name: 'Próxima tela' }).click(); await page.waitForTimeout(1000); } }, 300);
  await page.evaluate(() => { document.querySelector('.carousel').scrollIntoView({ block: 'center', behavior: 'instant' }); }); await page.waitForTimeout(2000);
  await measure('prédios: três avanços', async () => { for (let i = 0; i < 3; i++) { await page.getByRole('button', { name: 'Próximo prédio' }).click(); await page.waitForTimeout(900); } }, 300);
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(900);
  if (touch) {
    await measure('gaveta: abrir e fechar', async () => { await page.getByRole('button', { name: 'Abrir menu' }).tap(); await page.waitForTimeout(800); await page.getByRole('button', { name: 'Fechar menu' }).tap(); await page.waitForTimeout(500); }, 200);
  } else {
    await measure('menu Soluções: abrir e fechar', async () => { await page.getByRole('button', { name: 'Soluções', exact: true }).click(); await page.waitForTimeout(800); await page.keyboard.press('Escape'); await page.waitForTimeout(400); }, 200);
  }
  await ctx.close();
}
await browser.close();
