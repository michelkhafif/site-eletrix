// Validação de ponta a ponta da rodada 6 (C-1 a C-8). Uso:
//   node scripts/qa/rodada6.mjs [base-url] [blocos separados por vírgula]
// Com BASE_ANTES=http://... (build anterior servido), o C-8 também compara as posições com o antes.
import { chromium, webkit, devices } from 'playwright';
import fs from 'node:fs';

const base = (process.argv[2] || 'http://localhost:3001').replace(/\/$/, '');
const only = process.argv[3] ? process.argv[3].split(',') : null;
const before = process.env.BASE_ANTES?.replace(/\/$/, '');
const pages = Object.keys(JSON.parse(fs.readFileSync('src/data/pages.json', 'utf8')));
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || 'msedge' });
let passed = 0;
const failures = [];
const noise = [];
const ok = (cond, label, extra = '') => { if (cond) passed++; else { failures.push(label); console.log(`FALHA ${label} ${extra}`); } };
const sleep = (page, ms) => page.waitForTimeout(ms);
const consented = () => { try { localStorage.setItem('eletrix-consentimento', JSON.stringify({ analytics: false, marketing: false, version: 1, date: new Date().toISOString() })); } catch {} };

async function open(path = '/', { w = 1440, h = 900, reduced = false, engine = browser, device } = {}) {
  const touch = w < 768;
  const ctx = await engine.newContext(device ? { ...device } : { viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  await ctx.addInitScript(consented);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => noise.push(`${path} ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') noise.push(`${path} ${m.text()}`); });
  page.on('response', (r) => { if (r.status() >= 400) noise.push(`${r.status()} ${r.url()}`); });
  await page.goto(base + path, { waitUntil: 'networkidle' });
  await sleep(page, 700);
  return { ctx, page };
}
const glide = (page, y, ms = 400) => page.evaluate(async ([to, ms]) => {
  const from = scrollY, t0 = performance.now();
  await new Promise((r) => { const f = (t) => { const k = Math.min(1, (t - t0) / ms); scrollTo({ top: from + (to - from) * k, behavior: 'instant' }); k < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); });
}, [y, ms]);
const topOf = (page, sel) => page.evaluate((s) => document.querySelector(s).getBoundingClientRect().top + scrollY, sel);
/** Liga as cenas (primeira interação) e espera a montagem. */
const wake = async (page) => { await page.mouse.move(3, 300); await sleep(page, 2800); };
async function block(name, run) {
  if (only && !only.includes(name)) return;
  console.log(`\n## ${name}`);
  try { await run(); } catch (e) { failures.push(`${name}: ${e.message.split('\n')[0]}`); console.log('ERRO', e.message.split('\n').slice(0, 6).join(' ')); }
}

await block('C-1', async () => {
  const read = (page) => page.evaluate(() => ({
    off: parseFloat(getComputedStyle(document.querySelector('.hub-line')).strokeDashoffset),
    head: +getComputedStyle(document.querySelector('.hub-head-core')).opacity,
    arrive: new DOMMatrix(getComputedStyle(document.querySelector('.hub-arrive')).transform).m42,
    top: document.querySelector('.hub-photo').getBoundingClientRect().top,
  }));
  for (const [w, h, rate] of [[1280, 720, 1], [1440, 900, 1], [1920, 950, 1], [390, 844, 1], [1440, 900, 4], [390, 844, 4]]) {
    const label = `C-1 ${w}x${h}${rate > 1 ? ` CPU ${rate}x` : ''}`;
    const { ctx, page } = await open('/', { w, h });
    await wake(page);
    if (rate > 1) await (await ctx.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate });
    const y = await topOf(page, '.hub-photo');
    const walk = async (tops) => {
      const seen = [];
      for (const t of tops) { await glide(page, y - h * t, 250); await sleep(page, 900 * Math.min(rate, 2)); seen.push(await read(page)); }
      return seen;
    };
    const tops = [0.96, 0.78, 0.66, 0.54, 0.42, 0.32, 0.18];
    await glide(page, y - h * 1.35, 300); await sleep(page, 900);
    const down = await walk(tops);
    const offs = down.map((s) => s.off);
    ok(offs[0] > 0.97 && offs.at(-1) < 0.01, `${label}: o traço vai do zero à volta completa`, offs.map((v) => v.toFixed(2)).join(' '));
    ok(offs.every((v, i) => !i || v <= offs[i - 1] + 0.005), `${label}: só avança ao descer`, offs.map((v) => v.toFixed(2)).join(' '));
    ok(new Set(offs.filter((v) => v > 0.05 && v < 0.95).map((v) => v.toFixed(2))).size >= 3, `${label}: passa por estados intermediários (sem salto)`, offs.map((v) => v.toFixed(2)).join(' '));
    ok(down.at(-1).head < 0.05 && Math.abs(down.at(-1).arrive) < 1 && down[1].arrive > 5, `${label}: a foto chega e a ponta de luz some no fim`, JSON.stringify(down.at(-1)));
    const up = await walk([...tops].reverse());
    ok(up.at(-1).off > 0.97 && up[3].off > 0.05 && up[3].off < 0.95, `${label}: volta ao subir`, up.map((s) => s.off.toFixed(2)).join(' '));
    await ctx.close();
  }
  // chegando por um link, a cena está completa; o mouse inclina a camada própria, sem tocar na rolagem
  const { ctx, page } = await open('/', { w: 1920, h: 950 });
  await wake(page);
  // desde a rodada 8 o menu abre a página do Hub; quem rola até a seção são os links da própria home
  await page.locator('main a[href$="#eletrix-hub"]').first().click(); await sleep(page, 3200);
  const s = await read(page);
  ok(s.off < 0.01 && s.head < 0.05, 'C-1: pelo link para o Hub na home, a foto chega completa, sem ponta parada', JSON.stringify(s));
  const box = await page.locator('.hub-photo').boundingBox();
  await page.mouse.move(box.x + box.width * 0.85, box.y + box.height * 0.2, { steps: 6 }); await sleep(page, 900);
  const t = await page.evaluate(() => ['.hub-photo', '.hub-arrive', '.hub-tilt'].map((q) => getComputedStyle(document.querySelector(q)).transform));
  ok(t[0] === 'none' && t[2].startsWith('matrix3d'), 'C-1: o efeito do mouse tem camada própria', t.join(' | ').slice(0, 160));
  await ctx.close();
});

await block('C-2', async () => {
  const order = ['Mapa de estações', 'Acompanhamento da recarga', 'Recarga na tela de bloqueio', 'Lista de estações', 'Carteira', 'Perfil'];
  for (const [w, h] of [[390, 844], [360, 740], [1440, 900]]) {
    const { ctx, page } = await open('/', { w, h });
    await wake(page);
    await glide(page, await topOf(page, '.app-stage') - 60); await sleep(page, 1200);
    const front = () => page.evaluate(() => document.querySelector('.app-slide[data-place="front"]').getAttribute('aria-label'));
    const names = await page.locator('.app-slide').evaluateAll((a) => a.map((x) => x.getAttribute('aria-label')));
    ok(names.length === 6 && order.every((n, i) => names[i] === `${i + 1} de 6: ${n}`), `C-2 ${w}: seis telas, mapa primeiro e bloqueio depois da recarga`, names.join(' | '));
    await page.getByRole('button', { name: /Pausar a troca/ }).click();
    await page.getByRole('button', { name: /Mostrar Recarga na tela de bloqueio/ }).click(); await sleep(page, 1300);
    const img = await page.evaluate(() => { const i = document.querySelector('.app-slide[data-place="front"] picture img'); return { alt: i.alt, ok: i.complete && i.naturalWidth > 0 }; });
    ok(img.alt === 'Tela de bloqueio do iPhone com a recarga Eletrix em andamento' && img.ok, `C-2 ${w}: tela nova carregada, com o texto alternativo pedido`, JSON.stringify(img));
    if (w !== 360) await page.screenshot({ path: `qa/rodada-6/app-tela-bloqueio-${w}.png` });
    const places = await page.locator('.app-slide').evaluateAll((a) => a.map((x) => x.dataset.place).sort().join());
    ok(places === 'back,back-left,back-right,front,left,right', `C-2 ${w}: cada tela em um lugar`, places);
    ok(await page.locator('.app-controls .dots button').count() === 6, `C-2 ${w}: seis bolinhas`);
    for (let i = 0; i < 6; i++) await page.getByRole('button', { name: 'Próxima tela' }).click();
    await sleep(page, 900);
    ok((await front()).startsWith('3 de 6'), `C-2 ${w}: setas dão a volta completa`, await front());
    await page.getByRole('button', { name: 'Tela anterior' }).click(); await sleep(page, 900);
    ok((await front()).startsWith('2 de 6'), `C-2 ${w}: seta volta`);
    await page.locator('.app-stage').evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(page, 1300);
    const box = await page.locator('.app-stage').boundingBox();
    await page.mouse.move(box.x + box.width * 0.62, box.y + 160); await page.mouse.down(); await page.mouse.move(box.x + box.width * 0.2, box.y + 162, { steps: 8 }); await page.mouse.up(); await sleep(page, 900);
    ok((await front()).startsWith('3 de 6'), `C-2 ${w}: arraste avança`, await front());
    const bounds = await page.evaluate(() => ({ x: document.documentElement.scrollWidth - innerWidth, c: [...document.querySelectorAll('.app-controls button, .app-controls li')].every((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; }) }));
    ok(bounds.x <= 0 && bounds.c, `C-2 ${w}: controles cabem na tela`, JSON.stringify(bounds));
    await page.getByRole('button', { name: /Retomar a troca/ }).click();
    await page.mouse.move(2, 2); await page.evaluate(() => document.activeElement.blur());
    const a = await front(); await sleep(page, 4300);
    ok(await front() !== a, `C-2 ${w}: troca automática continua`);
    await ctx.close();
  }
});

await block('C-3', async () => {
  const safari = await webkit.launch();
  for (const [engine, name] of [[safari, 'iPhone 13'], [browser, 'Pixel 7']]) {
    const ctx = await engine.newContext({ ...devices[name] });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => noise.push(`${name} ${e.message}`));
    const state = () => page.evaluate(() => document.querySelector('.drawer')?.dataset.open);
    const tapOnce = async () => {
      const b = await page.locator('button[data-menu-button]').boundingBox();
      await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
      await sleep(page, 550);
      return state();
    };
    // com o aviso de cookies na tela, como na primeira visita
    const bad = [];
    for (const p of [...pages, '/nao-existe/']) {
      await page.goto(base + p, { waitUntil: 'networkidle' }); await sleep(page, 350);
      if (await tapOnce() !== 'true') bad.push(p);
      else {
        await page.locator('button[aria-label="Fechar menu"]').tap(); await sleep(page, 500);
        if (await state() !== 'false' || await tapOnce() !== 'true') bad.push(`${p} (segunda vez)`);
      }
    }
    ok(bad.length === 0, `C-3 ${name}: abre no primeiro toque em ${pages.length + 1} páginas`, bad.join(' '));
    // contato: com campo focado, vindo da home pela gaveta e navegando de novo
    await ctx.addInitScript(consented);
    await page.goto(base + '/contato/', { waitUntil: 'networkidle' }); await sleep(page, 500);
    await page.getByLabel('Seu nome').tap(); await page.keyboard.type('Teste'); await sleep(page, 200);
    ok(await tapOnce() === 'true', `C-3 ${name}: /contato/ com campo em foco`);
    ok(await page.evaluate(() => !document.activeElement.matches('input, textarea, select')), `C-3 ${name}: o campo solta o foco (teclado fecha)`);
    await page.goto(base + '/', { waitUntil: 'networkidle' }); await sleep(page, 500);
    await tapOnce();
    await page.locator('#menu-mobile').getByRole('link', { name: 'Fale com a Eletrix' }).tap(); await page.waitForURL(/contato/); await sleep(page, 900);
    ok(await state() === 'false' && await tapOnce() === 'true', `C-3 ${name}: vindo da home pela gaveta, abre de primeira`);
    await page.locator('#menu-mobile').getByRole('link', { name: 'Sobre' }).tap(); await page.waitForURL(/sobre/); await sleep(page, 900);
    ok(await state() === 'false' && await tapOnce() === 'true', `C-3 ${name}: saindo do contato pela gaveta e abrindo de novo`);
    await ctx.close();
    // um toque antes de o JavaScript chegar não se perde
    for (const p of ['/contato/', '/', '/eletrix-hub/', '/contato/?perfil=morador']) {
      const slow = await engine.newContext({ ...devices[name] });
      await slow.route('**/*.js', async (r) => { await new Promise((x) => setTimeout(x, 2200)); await r.continue().catch(() => {}); });
      const early = await slow.newPage();
      await early.goto(base + p, { waitUntil: 'commit' });
      await early.locator('button[data-menu-button]').waitFor(); await early.waitForTimeout(400);
      const b = await early.locator('button[data-menu-button]').boundingBox();
      await early.touchscreen.tap(b.x + 22, b.y + 22);
      await early.waitForFunction(() => document.querySelector('.drawer')?.dataset.open === 'true', null, { timeout: 12000 }).catch(() => {});
      ok(await early.evaluate(() => document.querySelector('.drawer')?.dataset.open === 'true' && !document.documentElement.classList.contains('menu-asked')), `C-3 ${name}: toque antes do carregamento abre o menu em ${p}`);
      await slow.close();
    }
  }
  await safari.close();
});

await block('C-4', async () => {
  for (const [w, h] of [[360, 740], [390, 844], [430, 932], [768, 1024], [1440, 900]]) {
    const { ctx, page } = await open('/', { w, h });
    await glide(page, await topOf(page, '#solucoes') + 100); await sleep(page, 900);
    const cards = await page.evaluate(() => [...document.querySelectorAll('.case-card > div:first-child')].map((d) => ({ r: d.offsetWidth / d.offsetHeight, src: d.querySelector('img').currentSrc, ok: d.querySelector('img').naturalWidth > 0 })));
    const want = w < 640 ? 1.6 : 4 / 3;
    ok(cards.length === 3 && cards.every((c) => Math.abs(c.r - want) < 0.02), `C-4 ${w}: fotos na proporção ${want.toFixed(2)}`, cards.map((c) => c.r.toFixed(2)).join(' '));
    ok(cards[1].src.includes('caso-sindico'), `C-4 ${w}: foto do síndico`, cards[1].src);
    if (w === 390 || w === 1440) {
      await page.evaluate(() => document.querySelectorAll('.case-card img').forEach((i) => { i.loading = 'eager'; }));
      await sleep(page, 700);
      await page.locator('[data-scene="cases"]').screenshot({ path: `qa/rodada-6/qual-o-seu-caso-${w}.png` });
    }
    await ctx.close();
  }
});

await block('C-5', async () => {
  const read = (page) => page.evaluate(() => {
    const view = document.querySelector('.carousel').getBoundingClientRect(), mid = view.left + view.width / 2;
    const cards = [...document.querySelectorAll('.carousel-slide')].map((s) => {
      const r = s.getBoundingClientRect(), m = new DOMMatrix(getComputedStyle(s).transform);
      return { i: +s.dataset.index, p: +s.dataset.p, off: r.left + r.width / 2 - mid, scale: m.a, w: r.width, z: +s.style.zIndex, o: +s.style.opacity, lay: s.offsetWidth, current: s.hasAttribute('data-current') };
    });
    const center = cards.reduce((a, b) => (Math.abs(a.off) < Math.abs(b.off) ? a : b));
    const dot = [...document.querySelectorAll('[aria-label^="Mostrar "]')].findIndex((d) => d.hasAttribute('aria-current') && d.closest('[aria-roledescription="carrossel"]').querySelector('.carousel'));
    return { cards, center, dot, view: view.width, y: scrollY, imgs: [...document.querySelectorAll('.carousel-slide img')].filter((i) => i.complete && i.naturalWidth).length };
  });
  const arrive = async (page) => { await glide(page, await topOf(page, '#portfolio') - 80); await sleep(page, 1800); };
  const pause = (page) => page.getByRole('button', { name: 'Pausar a passagem automática' }).click();

  for (const [w, h] of [[390, 844], [360, 740], [768, 1024], [1280, 800], [1440, 900], [1920, 950]]) {
    const { ctx, page } = await open('/', { w, h });
    await wake(page); await arrive(page); await pause(page); await sleep(page, 900);
    const a = await read(page);
    const sides = a.cards.filter((c) => Math.abs(c.p - a.center.p) === 1);
    // até o primeiro cartão fora da tela, de cada lado
    const few = w <= 768 ? 5 : w < 1700 ? 7 : 9;
    ok(a.cards.length === few, `C-5 ${w}: ${few} cartões no HTML`, `${a.cards.length}`);
    ok(Math.abs(a.center.off) < 1.5 && Math.abs(a.center.scale - 1) < 0.005 && sides.every((c) => c.scale < 0.82 && c.z < a.center.z), `C-5 ${w}: cartão central maior e à frente`, JSON.stringify([a.center.off, a.center.scale, sides.map((s) => s.scale)]));
    if (w < 768) {
      const share = a.center.w / a.view;
      ok(share > 0.73 && share < 0.81 && sides.every((c) => Math.abs(c.off) - c.w / 2 < a.view / 2 - 20), `C-5 ${w}: centro com ~76% da largura e vizinhos nas bordas`, share.toFixed(3));
    }
    // os cartões visíveis cobrem a faixa sem buraco no meio
    const vis = a.cards.filter((c) => c.o > 0.05 && Math.abs(c.off) - c.w / 2 < a.view / 2).sort((x, y) => x.off - y.off);
    ok(vis.slice(1).every((c, i) => (c.off - c.w / 2) - (vis[i].off + vis[i].w / 2) < 2), `C-5 ${w}: sem buracos entre os cartões`);
    // no celular as setas ficam só para teclado e leitor de tela
    for (let n = 0; n < 17; n++) await page.getByRole('button', { name: 'Próximo prédio' }).dispatchEvent('click');
    await sleep(page, 1800);
    const b = await read(page);
    ok(b.center.i === (a.center.i + 17) % 16 && b.cards.length === few && Math.abs(b.center.off) < 1.5, `C-5 ${w}: 17 avanços dão a volta sem emenda`, JSON.stringify([a.center.i, b.center.i, b.center.off]));
    await page.locator('.carousel').focus(); await page.keyboard.press('ArrowLeft'); await sleep(page, 1100);
    ok((await read(page)).center.i === (b.center.i + 15) % 16, `C-5 ${w}: seta do teclado volta um`);
    await page.evaluate(() => document.activeElement.blur());
    if (w >= 768) {
      await page.getByRole('button', { name: /Mostrar Arquipeo/ }).click(); await sleep(page, 1500);
      ok((await read(page)).center.i === 14, `C-5 ${w}: bolinha leva ao prédio`);
      // clique no vizinho traz para o centro
      const n = await read(page);
      const view = await page.locator('.carousel').boundingBox();
      await page.mouse.click(view.x + view.width / 2 + n.center.lay * 0.86, view.y + view.height / 2); await sleep(page, 1300);
      ok((await read(page)).center.i === (n.center.i + 1) % 16, `C-5 ${w}: clique no vizinho traz para o centro`);
      // arraste com o mouse acompanha o gesto, com escala contínua, e a inércia leva adiante
      const start = await read(page);
      const y = view.y + view.height / 2, x = view.x + view.width / 2 + 200;
      await page.mouse.move(x, y); await page.mouse.down();
      const scales = [];
      for (let k = 1; k <= 6; k++) { await page.mouse.move(x - k * start.center.lay * 0.08, y); await sleep(page, 60); const m = await read(page); scales.push(m.cards.find((c) => c.p === start.center.p).scale); }
      ok(scales.every((s, i) => !i || s < scales[i - 1]) && scales[0] <= 1, `C-5 ${w}: ao arrastar, o cartão encolhe aos poucos`, scales.map((s) => s.toFixed(3)).join(' '));
      await sleep(page, 250); await page.mouse.up(); await sleep(page, 1400);
      const slow = await read(page);
      ok(slow.center.p === start.center.p + 1 && Math.abs(slow.center.off) < 1.5, `C-5 ${w}: soltando devagar, assenta no mais próximo`, `${slow.center.p - start.center.p}`);
      await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x - 420, y, { steps: 6 }); await page.mouse.up(); await sleep(page, 1900);
      const fast = await read(page);
      ok(fast.center.p - slow.center.p >= 2 && Math.abs(fast.center.off) < 1.5, `C-5 ${w}: gesto rápido continua deslizando (inércia)`, `${fast.center.p - slow.center.p}`);
      // trackpad
      await page.mouse.move(view.x + view.width / 2, y);
      const scroll0 = await page.evaluate(() => scrollY);
      for (let k = 0; k < 8; k++) { await page.mouse.wheel(60, 2); await sleep(page, 16); }
      await sleep(page, 1500);
      const wheel = await read(page);
      ok(wheel.center.p > fast.center.p && Math.abs(wheel.center.off) < 1.5 && Math.abs(wheel.y - scroll0) < 3, `C-5 ${w}: trackpad na horizontal move o carrossel`, `${wheel.center.p - fast.center.p} y ${wheel.y - scroll0}`);
      await page.mouse.wheel(0, 300); await sleep(page, 900);
      ok((await page.evaluate(() => scrollY)) > scroll0 + 100, `C-5 ${w}: a roda na vertical continua rolando a página`);
      await arrive(page);
    }
    await page.getByRole('button', { name: 'Retomar a passagem automática' }).click();
    await page.mouse.move(2, 2); await page.evaluate(() => document.activeElement.blur());
    await sleep(page, 3200);
    const auto0 = await read(page); await sleep(page, 3800);
    const auto1 = await read(page);
    ok(auto1.center.p > auto0.center.p, `C-5 ${w}: passagem automática`, `${auto0.center.p} -> ${auto1.center.p}`);
    ok(auto1.imgs >= few - 2, `C-5 ${w}: fotos prontas antes de chegar ao centro`, `${auto1.imgs}`);
    if (w === 390 || w === 1440) {
      // fora da tela não anda
      await glide(page, 0); await sleep(page, 800);
      const off0 = await page.evaluate(() => document.querySelector('.carousel-slide[data-current]').dataset.p); await sleep(page, 4200);
      ok(off0 === await page.evaluate(() => document.querySelector('.carousel-slide[data-current]').dataset.p), `C-5 ${w}: parado fora da tela`);
      await arrive(page);
      await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); });
      await sleep(page, 700);
      const hid = (await read(page)).center.p; await sleep(page, 4200);
      ok((await read(page)).center.p === hid, `C-5 ${w}: parado com a aba escondida`);
    }
    ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `C-5 ${w}: sem rolagem horizontal`);
    ok(await page.locator('#portfolio ul.sr-only li').count() === 16, `C-5 ${w}: os 16 prédios para leitores de tela e buscadores`);
    await ctx.close();
  }

  // dedo de verdade (eventos de toque do navegador): horizontal move o carrossel, vertical rola a página
  {
    const { ctx, page } = await open('/', { w: 390, h: 844 });
    await wake(page); await arrive(page); await pause(page); await sleep(page, 900);
    const cdp = await ctx.newCDPSession(page);
    const box = await page.locator('.carousel').boundingBox();
    const y = box.y + box.height / 2;
    // cada toque leva o seu horário: a velocidade do gesto não depende de a máquina estar ocupada
    const swipe = async (x0, y0, x1, y1, steps, stepMs, hold = 0) => {
      let t = Date.now() / 1000;
      const send = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints, timestamp: t });
      await send('touchStart', [{ x: x0, y: y0 }]);
      for (let k = 1; k <= steps; k++) { await sleep(page, stepMs); t += stepMs / 1000; await send('touchMove', [{ x: x0 + (x1 - x0) * k / steps, y: y0 + (y1 - y0) * k / steps }]); }
      if (hold) { await sleep(page, hold); t += hold / 1000; }
      t += 0.004;
      await send('touchEnd', []);
    };
    const a = await read(page);
    await swipe(300, y, 190, y + 8, 8, 30, 200); await sleep(page, 1300);
    const b = await read(page);
    ok(b.center.p === a.center.p + 1 && Math.abs(b.center.off) < 1.5 && Math.abs(b.y - a.y) < 3, 'C-5 toque: arraste horizontal avança um, sem rolar a página', `${b.center.p - a.center.p} y ${b.y - a.y}`);
    await swipe(340, y, 40, y, 6, 12); await sleep(page, 1900);
    const c = await read(page);
    ok(c.center.p - b.center.p >= 2 && Math.abs(c.center.off) < 1.5, 'C-5 toque: peteleco desliza com inércia', `${c.center.p - b.center.p}`);
    await swipe(80, y, 300, y - 6, 8, 25, 200); await sleep(page, 1300);
    ok((await read(page)).center.p < c.center.p, 'C-5 toque: arraste para o outro lado volta');
    const d = await read(page);
    await swipe(200, y + 80, 206, y - 200, 10, 16); await sleep(page, 1300);
    const e = await read(page);
    ok(e.y > d.y + 100 && e.center.p === d.center.p, 'C-5 toque: gesto vertical rola a página, sem mover o carrossel', `y ${e.y - d.y} p ${e.center.p - d.center.p}`);
    await ctx.close();
  }
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    const { ctx, page } = await open('/', { w, h, reduced: true });
    await arrive(page);
    const a = await read(page); await sleep(page, 4300);
    ok((await read(page)).center.p === a.center.p && await page.getByRole('button', { name: /passagem automática/ }).count() === 0, `C-5 reduzido ${w}: não anda sozinho`);
    await page.getByRole('button', { name: 'Próximo prédio' }).dispatchEvent('click'); await sleep(page, 60);
    const b = await read(page);
    ok(b.center.p === a.center.p + 1 && Math.abs(b.center.off) < 1.5, `C-5 reduzido ${w}: troca direta, sem deslizar`, `${b.center.off}`);
    await ctx.close();
  }
});

await block('C-6', async () => {
  for (const [w, h] of [[360, 740], [390, 844]]) {
    const { ctx, page } = await open('/', { w, h });
    await page.getByRole('button', { name: 'Abrir menu' }).tap(); await sleep(page, 600);
    await page.locator('#menu-mobile').getByRole('button', { name: 'Soluções' }).tap(); await sleep(page, 500);
    const m = await page.evaluate(() => [...document.querySelectorAll('#gaveta-solucoes a')].map((a) => {
      const spans = a.querySelectorAll('span span');
      const walker = document.createTreeWalker(a, NodeFilter.SHOW_TEXT), first = walker.nextNode(), range = document.createRange();
      range.selectNodeContents(first);
      return { x: Math.round(range.getBoundingClientRect().left), parts: [...spans].map((s) => ({ t: s.textContent, size: parseFloat(getComputedStyle(s).fontSize), color: getComputedStyle(s).color, top: s.getBoundingClientRect().top, lines: Math.round(s.getBoundingClientRect().height / parseFloat(getComputedStyle(s).lineHeight)) })), text: first.textContent };
    }));
    for (const [name, note] of [['Eletrix Hub', 'Recarga tarifada · corporativos e shoppings'], ['Eletrix Rent', 'Recarga coletiva · residenciais e hotéis']]) {
      const row = m.find((r) => r.text === name);
      ok(row && row.parts[1]?.t === note && row.parts[1].size < row.parts[0].size && row.parts[1].color !== row.parts[0].color && row.parts[1].top > row.parts[0].top && row.parts[1].lines === 1, `C-6 ${w}: ${name} com a descrição embaixo, menor, mais clara e em uma linha`, JSON.stringify(row?.parts));
    }
    ok(new Set(m.map((r) => r.x)).size === 1, `C-6 ${w}: todos os itens alinhados`, m.map((r) => r.x).join(' '));
    await page.locator('#gaveta-solucoes').getByText('Eletrix Rent').scrollIntoViewIfNeeded(); await sleep(page, 300);
    await page.screenshot({ path: `qa/rodada-6/menu-solucoes-${w}.png` });
    await ctx.close();
  }
  const { ctx, page } = await open('/');
  await page.getByRole('button', { name: 'Soluções', exact: true }).hover(); await sleep(page, 600);
  const text = await page.locator('#menu-solucoes').innerText();
  ok(text.includes('Recarga tarifada para corporativos e shoppings.') && text.includes('Recarga coletiva para residenciais e hotéis.'), 'C-6: mega menu coerente');
  await ctx.close();
});

await block('C-7', async () => {
  const safari = await webkit.launch();
  for (const engine of [browser, safari]) {
    for (const [w, h] of [[360, 780], [390, 844], [430, 932], [768, 1024], [1024, 768], [1440, 900], [1920, 950]]) {
      const ctx = await engine.newContext({ viewport: { width: w, height: h } });
      await ctx.addInitScript(consented);
      const page = await ctx.newPage();
      await page.goto(base + '/', { waitUntil: 'networkidle' }); await sleep(page, 1500);
      const m = await page.evaluate(() => {
        const mask = document.querySelector('.hero-mask').getBoundingClientRect(), h = document.querySelector('#hero-t'), s = getComputedStyle(h);
        const size = parseFloat(s.fontSize), pad = parseFloat(s.paddingBottom), last = h.getBoundingClientRect().bottom - pad;
        return { room: mask.bottom - last, need: size * 0.14, gap: document.querySelector('.hero-lift .grid').getBoundingClientRect().top - last };
      });
      ok(m.room >= m.need, `C-7 ${engine === safari ? 'WebKit' : 'Chromium'} ${w}: folga para as pernas das letras`, `${m.room.toFixed(1)} < ${m.need.toFixed(1)}`);
      ok(Math.abs(m.gap - (w < 768 ? 20 : 36)) < 1, `C-7 ${w}: botões no mesmo lugar em relação ao título`, `${m.gap}`);
      await ctx.close();
    }
  }
  await safari.close();
});

await block('C-8', async () => {
  // primeira visita, com o aviso de cookies: nada cobre o link
  for (const [w, h] of [[360, 780], [390, 844], [430, 932]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    await page.goto(base + '/', { waitUntil: 'networkidle' }); await sleep(page, 2600);
    const read = () => page.evaluate(() => {
      const a = document.querySelector('.hero-ask a').getBoundingClientRect(), f = document.querySelector('.wa-float'), b = document.querySelector('.wa-button').getBoundingClientRect(), bar = document.querySelector('.consent-bar').getBoundingClientRect();
      const shown = getComputedStyle(f).visibility !== 'hidden';
      return { shown, covers: shown && !(b.right <= a.left || b.left >= a.right || b.bottom <= a.top || b.top >= a.bottom), under: bar.top < a.bottom };
    });
    const top = await read();
    ok(!top.covers, `C-8 ${w}: na primeira visita, o WhatsApp não cobre o link`, JSON.stringify(top));
    await glide(page, 1600); await sleep(page, 900);
    ok((await read()).shown, `C-8 ${w}: rolando, o botão do WhatsApp volta`);
    await ctx.close();
  }
  const measure = (page) => page.evaluate(() => {
    const top = (e) => e.getBoundingClientRect().top, lift = document.querySelector('.hero-lift'), p = lift.querySelector('p'), a = p.querySelector('a');
    const f = document.querySelector('.hero-photo .cover-frame').getBoundingClientRect();
    return { title: top(lift.querySelector('h1')), buttons: top(lift.querySelector('.grid')), link: top(a), numbers: top(lift.querySelector('dl')), height: p.getBoundingClientRect().height, fits: p.scrollWidth <= p.clientWidth && a.getBoundingClientRect().right <= innerWidth - 16, linkText: a.textContent, text: p.textContent, href: a.getAttribute('href'), photo: [f.x, f.y, f.width, f.height].map(Math.round).join(), size: getComputedStyle(p).fontSize };
  });
  for (const [w, h] of [[360, 640], [360, 780], [375, 667], [390, 844], [412, 915], [430, 932], [1440, 900]]) {
    const { ctx, page } = await open('/', { w, h });
    await sleep(page, 2200);
    const m = await measure(page);
    ok(m.height < 30 && m.fits, `C-8 ${w}x${h}: pergunta e link em uma linha, inteiros`, `${m.height} ${m.fits} ${m.size}`);
    ok(m.linkText === 'Adequação à IT-41' && m.text === 'Precisa se adequar à norma? Adequação à IT-41' && m.href.endsWith('/#it-41'), `C-8 ${w}: textos e destino`, `${m.text} ${m.href}`);
    if (before) {
      await page.goto(before + '/', { waitUntil: 'networkidle' }); await sleep(page, 2900);
      const old = await measure(page);
      const moved = (k) => m[k] - old[k];
      ok(Math.abs(moved('numbers')) < 1 && m.photo === old.photo, `C-8 ${w}x${h}: números e foto não mudaram de lugar`, `${moved('numbers')} ${m.photo} ${old.photo}`);
      if (w < 640) ok(Math.abs(moved('link')) < 1.5 && Math.abs(moved('title') - 20.9) < 1.5 && Math.abs(moved('buttons') - 20.9) < 1.5, `C-8 ${w}x${h}: a linha fica na altura da antiga segunda linha; título e botões descem uma linha`, `link ${moved('link').toFixed(1)} título ${moved('title').toFixed(1)} botões ${moved('buttons').toFixed(1)}`);
      else ok(Math.abs(moved('title')) < 1 && Math.abs(moved('link')) < 1, `C-8 ${w}: computador igual`);
    }
    await ctx.close();
  }
});

await browser.close();
console.log(`\n${passed} verificações ok, ${failures.length} falha(s)`);
for (const f of failures) console.log(` - ${f}`);
const relevant = [...new Set(noise)].filter((n) => !/nao-existe|status of 404|Failed to load resource|ERR_ABORTED/.test(n));
console.log(relevant.length ? `Console e rede:\n${relevant.slice(0, 25).join('\n')}` : 'Console e rede sem erros');
process.exit(failures.length ? 1 : 0);
