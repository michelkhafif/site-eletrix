// Menu do celular: UM toque tem de abrir a gaveta, com a animação, em qualquer página e momento.
// Toques reais (touchscreen.tap, com teste de colisão), iPhone 13 no WebKit e Pixel 7 no Chromium.
//
//   node scripts/qa/menu7.mjs todas [--dir out] [--ciclos 3]
//       teste permanente: todas as páginas e a 404, um toque antes de o site carregar (prazo de 3 s) e várias
//       aberturas depois (1 s), com processador lento. Sai com erro se qualquer abertura precisar de mais de um toque
//       ou vier sem movimento. Opções: --paginas /contato/,/sobre/ · --motor iPhone · --paralelo 1
//   node scripts/qa/menu7.mjs taxa [--versoes antes:pasta,depois:out] [--reps 5] [--so direto,navegacao]
//       mede a taxa de falha por cenário, com rede "Fast 3G" e processador lento. Com duas versões, as tentativas
//       são intercaladas na mesma fila, sob as mesmas condições da máquina.
//
// "Resposta" é o tempo entre o dedo tocar e a gaveta aparecer em movimento na tela.
//
// Processador lento: no Chromium, 4x pelo protocolo do navegador; o WebKit não tem isso, então a página roda
// um laço que ocupa metade da linha principal nos primeiros 9 s.
import { chromium, webkit, devices } from 'playwright';
import fs from 'node:fs';
import { serveSlow } from './serve-lento.mjs';

const args = process.argv.slice(2);
const mode = args[0] === 'taxa' ? 'taxa' : 'todas';
const arg = (name, def) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : def; };
const dir = arg('dir', 'out');
const reps = Number(arg('reps', 5));
const cycles = Number(arg('ciclos', 3));
const versions = (arg('versoes') || `${arg('rotulo', 'agora')}:${dir}`).split(',').map((v) => ({ label: v.slice(0, v.indexOf(':')), dir: v.slice(v.indexOf(':') + 1) }));
const only = arg('so', '')?.split(',').filter(Boolean);
const workers = Number(arg('paralelo', mode === 'todas' ? 1 : 2));
const motor = arg('motor', '');
const live = arg('no-ar', '');
const pages = Object.keys(JSON.parse(fs.readFileSync('src/data/pages.json', 'utf8')));
/** Um toque que não abre dentro deste prazo é o que faz a pessoa tocar de novo. */
const LIMIT = 1000;

const consented = () => { try { localStorage.setItem('eletrix-consentimento', JSON.stringify({ analytics: false, marketing: false, version: 1, date: new Date().toISOString() })); } catch {} };
const busy = () => { const spin = () => { const end = performance.now() + 50; while (performance.now() < end); if (performance.now() < 9000) setTimeout(spin, 50); }; setTimeout(spin, 0); };
/** Observador dentro da página: quando houve toque, quando a gaveta abriu ou fechou e onde ela estava a cada quadro. */
const observer = () => {
  const log = (window.__menu = { taps: [], changes: [], frames: [], runs: [], events: [] });
  for (const t of ['touchstart', 'touchend', 'touchcancel', 'click']) addEventListener(t, (e) => log.events.push(`${t}@${Math.round(e.timeStamp)}:${e.target.closest?.('[data-menu-button]') ? 'botao' : e.target.nodeName}`), { capture: true, passive: true });
  addEventListener('touchstart', (e) => { if (e.target.closest?.('[data-menu-button]')) log.taps.push(e.timeStamp); }, { capture: true, passive: true });
  addEventListener('transitionrun', (e) => {
    if (e.propertyName !== 'transform' || !e.target.classList?.contains('drawer-panel')) return;
    // a transição que o navegador criou: de onde parte e quanto dura
    const a = e.target.getAnimations?.().find((x) => x.transitionProperty === 'transform');
    log.runs.push({ t: performance.now(), duration: a?.effect.getTiming().duration ?? 0, from: a?.effect.getKeyframes()[0]?.transform ?? '' });
  }, true);
  let was = false;
  const tick = () => {
    const d = document.querySelector('.drawer'), p = d?.querySelector('.drawer-panel');
    if (p) {
      const open = d.dataset.open === 'true';
      if (open !== was) { log.changes.push({ t: performance.now(), open }); was = open; }
      if ((open || d.hasAttribute('data-prep')) && log.frames.length < 3000) { const w = p.offsetWidth; log.frames.push({ t: performance.now(), open, x: (p.getBoundingClientRect().left - (document.documentElement.clientWidth - w)) / w }); }
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

const engines = {};
async function engineFor(name) {
  engines[name] ??= name === 'iPhone' ? webkit.launch() : chromium.launch({ channel: process.env.PW_CHANNEL || 'msedge' });
  return engines[name];
}
const deviceFor = (name) => (name === 'iPhone' ? devices['iPhone 13'] : devices['Pixel 7']);

async function session(name, { consent = true, slow = true } = {}) {
  const browser = await engineFor(name);
  const ctx = await browser.newContext({ ...deviceFor(name) });
  if (consent) await ctx.addInitScript(consented);
  if (slow && name === 'iPhone') await ctx.addInitScript(busy);
  await ctx.addInitScript(observer);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
  if (slow && name === 'Android') await (await ctx.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: 4 });
  return { ctx, page, errors };
}

/** Espera o botão estar pintado e com o CSS aplicado (o primeiro instante em que dá para tocar nele). */
async function painted(page) {
  await page.waitForFunction(() => { const b = document.querySelector('[data-menu-button]'); return b && b.getBoundingClientRect().width >= 40 && getComputedStyle(b).display === 'grid'; }, null, { timeout: 45000, polling: 'raf' });
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
}
const center = (page, sel) => page.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, sel);
const tapAt = async (page, sel) => { const c = await center(page, sel); await page.touchscreen.tap(c.x, c.y); };
const isOpen = (page) => page.evaluate(() => document.querySelector('.drawer')?.dataset.open === 'true');

/** Dedo que escorrega alguns pixels durante o toque (só Chromium, pelo protocolo do navegador). */
async function slippyTap(page, dx, dy) {
  const c = await center(page, '[data-menu-button]');
  const cdp = await page.context().newCDPSession(page);
  const send = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  await send('touchStart', c.x - dx / 2, c.y - dy / 2);
  for (let i = 1; i <= 4; i++) { await send('touchMove', c.x - dx / 2 + (dx * i) / 4, c.y - dy / 2 + (dy * i) / 4); await page.waitForTimeout(16); }
  await send('touchEnd');
}

/** UM toque e o que aconteceu com ele. `settle` = quanto esperar para ver se a gaveta continua aberta. */
async function oneTap(page, { tap, settle = 1500, limit = LIMIT, loading = false } = {}) {
  // o WebKit de teste desenha por software (quadros de ~150 ms com a gaveta em movimento): lá basta um quadro no meio
  // durante o carregamento a linha principal está ocupada e este medidor (que roda nela) perde quadros que o
  // navegador desenha por conta própria: ali basta a transição ter começado
  const needed = loading ? 0 : page.context().browser().browserType().name() === 'webkit' ? 1 : 2;
  const mark = await page.evaluate(() => { const l = window.__menu; return { taps: l.taps.length, changes: l.changes.length, frames: l.frames.length, runs: l.runs.length, was: document.querySelector('.drawer')?.dataset.open === 'true' }; });
  if (mark.was) return { ok: false, animated: false, why: 'já estava aberta' };
  await (tap ? tap() : tapAt(page, '[data-menu-button]'));
  await page.waitForFunction((n) => window.__menu.changes.slice(n).some((c) => c.open), mark.changes, { timeout: 8000, polling: 50 }).catch(() => {});
  await page.waitForTimeout(settle);
  return page.evaluate(([m, LIMIT, needed]) => {
    const l = window.__menu;
    const touched = l.taps[m.taps];
    const changes = l.changes.slice(m.changes);
    const opened = changes.find((c) => c.open);
    const open = document.querySelector('.drawer')?.dataset.open === 'true';
    // a pessoa só percebe a abertura quando a gaveta aparece em movimento
    const seen = opened ? l.frames.slice(m.frames).find((f) => f.t >= opened.t - 5 && f.x < 0.97) : undefined;
    const latency = seen && touched !== undefined ? Math.round(seen.t - touched) : null;
    const mid = opened ? l.frames.slice(m.frames).filter((f) => f.open && f.t >= opened.t - 5 && f.x > 0.03 && f.x < 0.97).length : 0;
    const run = l.runs.slice(m.runs).at(-1);
    // no WebKit de teste, um quadro pode levar meio segundo: se o medidor não pegou o meio do caminho, vale a própria
    // transição (longa e partindo de fora do lugar), conferida no navegador
    const real = Boolean(run) && run.duration >= 400 && run.from !== '' && run.from !== 'none' && !/matrix\(1, 0, 0, 1, 0, 0\)|translate(3d)?\(0(px)?[,)]/.test(run.from);
    const animated = Boolean(opened) && Boolean(run) && (mid >= needed || (needed === 1 && real));
    const why = !opened ? 'não abriu' : !open ? 'abriu e fechou sozinha' : latency > LIMIT ? `demorou ${latency} ms` : '';
    const trail = l.frames.slice(m.frames).filter((f) => f.open).slice(0, 8).map((f) => f.x.toFixed(2)).join(' ');
    return { ok: !why, animated, why, latency, mid, ...(why || !animated ? { events: `quadros ${trail} | ${l.events.slice(-6).join(' ')}` } : {}) };
  }, [mark, limit, needed]);
}
async function close(page, how = 'x') {
  if (how === 'esc') await page.keyboard.press('Escape');
  else if (how === 'fresta') { const h = await page.evaluate(() => innerHeight); await page.touchscreen.tap(14, h / 2); }
  else await tapAt(page, '.drawer button[aria-label="Fechar menu"]');
  await page.waitForFunction(() => document.querySelector('.drawer')?.dataset.open !== 'true', null, { timeout: 5000 });
}

const results = [];
const record = (version, scenario, engine, path, r, errors) => {
  results.push({ version, scenario, engine, path, ...r });
  if (!r.ok || !r.animated) console.log(`  falhou  ${version.padEnd(7)} ${scenario.padEnd(22)} ${engine.padEnd(8)} ${path.padEnd(42)} ${r.why || 'abriu sem movimento'}${r.events ? ` | ${r.events}` : ''}${errors?.length ? ` | ${errors[0].slice(0, 90)}` : ''}`);
};

async function pool(jobs, size, serverOpts) {
  let next = 0;
  await Promise.all(Array.from({ length: size }, async () => {
    const servers = {};
    // --no-ar https://eletrix.mobi: testa o site publicado, em vez de servir uma pasta
    for (const v of versions) servers[v.label] = live ? { url: live.replace(/\/$/, ''), close: () => {} } : await serveSlow({ dir: v.dir, ...serverOpts });
    while (next < jobs.length) {
      const job = jobs[next++];
      try { await job.run(servers[job.version].url); }
      catch (e) { record(job.version, job.scenario, job.engine, job.path, { ok: false, animated: false, why: `erro: ${e.message.split('\n')[0].slice(0, 120)}` }); }
    }
    Object.values(servers).forEach((s) => s.close());
  }));
}

const jobs = [];
const job = (scenario, engine, path, run) => {
  if (only.length && !only.some((o) => scenario.startsWith(o))) return;
  if (motor && engine !== motor) return;
  for (const { label } of versions) jobs.push({ version: label, scenario, engine, path, run: (base) => run(base, (r, errors, s = scenario) => record(label, s, engine, path, r, errors)) });
};
const names = ['iPhone', 'Android'];

if (mode === 'todas') {
  const chosen = arg('paginas', '')?.split(',').filter(Boolean);
  for (const engine of names) for (const path of chosen.length ? chosen : [...pages, '/pagina-que-nao-existe/']) {
    job('todas', engine, path, async (base, done) => {
      const { ctx, page, errors } = await session(engine);
      await page.goto(base + path, { waitUntil: 'commit' });
      await painted(page);
      // antes de o site terminar de carregar
      // um toque só: mesmo ocupado, o navegador tem de abrir (e a gaveta, continuar aberta)
      done(await oneTap(page, { settle: 900, limit: 3000, loading: true }), errors, 'todas: no carregamento');
      if (await isOpen(page)) await close(page);
      await page.waitForLoadState('load').catch(() => {});
      await page.waitForTimeout(1500);
      for (let i = 0; i < cycles; i++) {
        if (await isOpen(page)) await close(page);
        // ímpar: reabre com a gaveta ainda saindo (ela volta do meio do caminho, um percurso curto demais para medir
        // por quadros); par: reabre com ela já fechada
        const flying = i % 2 === 1;
        await page.waitForTimeout(flying ? 80 : 450);
        done(await oneTap(page, { settle: 700, loading: flying }), errors, flying ? 'todas: reabrir em movimento' : 'todas: carregada');
        await close(page, ['x', 'fresta', 'esc'][i % 3]);
      }
      if (errors.length) done({ ok: false, animated: false, why: `erro no console: ${errors[0].slice(0, 100)}` }, [], 'todas: console');
      await ctx.close();
    });
  }
  await pool(jobs, workers, { latency: 300, rate: 400_000 });
} else {
  const sample = ['/', '/contato/', '/sobre/', '/parceiros/', '/eletrix-hub/', '/adequacao-it-41/', '/sao-paulo/', '/guias/it-41-carregador-veicular/'];
  const wait = (page, phase) => (phase === 'no início' ? Promise.resolve() : phase === 'no meio' ? page.waitForLoadState('domcontentloaded').then(() => page.waitForTimeout(900)) : page.waitForLoadState('load').then(() => page.waitForTimeout(2000)));
  for (let rep = 0; rep < reps; rep++) for (const engine of names) {
    // 1. entrar direto na página e tocar no início, no meio e depois do carregamento
    for (const path of sample) for (const phase of ['no início', 'no meio', 'depois']) {
      job(`direto: ${phase}`, engine, path, async (base, done) => {
        const { ctx, page, errors } = await session(engine);
        await page.goto(base + path, { waitUntil: 'commit' });
        await painted(page); await wait(page, phase);
        done(await oneTap(page), errors);
        await ctx.close();
      });
    }
    // 2. chegar à página navegando pelo site, saindo da home pela gaveta
    for (const [path, delay] of [['/contato/', 0], ['/sobre/', 250], ['/parceiros/', 900]]) {
      job('navegacao: pela gaveta', engine, path, async (base, done) => {
        const { ctx, page, errors } = await session(engine);
        await page.goto(base + '/', { waitUntil: 'load' }); await page.waitForTimeout(1500);
        await tapAt(page, '[data-menu-button]');
        await page.waitForFunction(() => document.querySelector('.drawer')?.dataset.open === 'true', null, { timeout: 8000 });
        await page.waitForTimeout(700);
        await page.locator(`#menu-mobile a[href^="${path}"]:visible`).last().tap();
        await page.waitForURL(`**${path}*`, { timeout: 30000, waitUntil: 'commit' });
        await page.waitForFunction(() => document.querySelector('.drawer')?.dataset.open !== 'true');
        await page.waitForTimeout(delay);
        done(await oneTap(page), errors);
        await ctx.close();
      });
    }
    // 2b. tocar no menu enquanto a próxima página (transição) ainda está chegando
    for (const path of ['/eletrix-hub/', '/condominios/', '/instalacao-carregador-residencial/']) {
      job('navegacao: durante a troca', engine, path, async (base, done) => {
        const { ctx, page, errors } = await session(engine);
        await page.goto(base + '/', { waitUntil: 'load' }); await page.waitForTimeout(1500);
        await page.evaluate((p) => document.querySelector(`main a[href="${p}"], footer a[href="${p}"]`).click(), path);
        await page.waitForTimeout(60);
        done(await oneTap(page, { settle: 4500 }), errors);
        await ctx.close();
      });
    }
    // 3. abrir, fechar e abrir de novo em seguida
    job('reabrir em seguida', engine, '/sobre/', async (base, done) => {
      const { ctx, page, errors } = await session(engine, { slow: false });
      await page.goto(base + '/sobre/', { waitUntil: 'load' }); await page.waitForTimeout(1200);
      for (const gap of [0, 60, 120, 200, 500]) {
        if (!(await isOpen(page))) { await tapAt(page, '[data-menu-button]'); await page.waitForTimeout(700); }
        await close(page); await page.waitForTimeout(gap);
        // abaixo de 200 ms a gaveta ainda está saindo: ela volta do meio do caminho, um percurso curto demais para
        // medir por quadros
        done(await oneTap(page, { settle: 700, loading: gap < 200 }), errors);
      }
      await ctx.close();
    });
    // 4. com o aviso de cookies, o balão do WhatsApp, depois de rolar e depois do formulário
    job('com o aviso de cookies', engine, '/sobre/', async (base, done) => {
      const { ctx, page, errors } = await session(engine, { consent: false });
      await page.goto(base + '/sobre/', { waitUntil: 'load' }); await page.waitForTimeout(3500);
      done(await oneTap(page), errors);
      await ctx.close();
    });
    job('com o balão fechado', engine, '/parceiros/', async (base, done) => {
      const { ctx, page, errors } = await session(engine);
      await page.goto(base + '/parceiros/', { waitUntil: 'load' }); await page.waitForTimeout(1500);
      await page.locator('button[aria-label="Fechar a mensagem"]').tap(); await page.waitForTimeout(200);
      done(await oneTap(page), errors);
      await ctx.close();
    });
    job('depois de rolar', engine, '/eletrix-hub/', async (base, done) => {
      const { ctx, page, errors } = await session(engine);
      await page.goto(base + '/eletrix-hub/', { waitUntil: 'load' }); await page.waitForTimeout(1500);
      await page.evaluate(() => scrollTo({ top: 2200, behavior: 'smooth' })); await page.waitForTimeout(120);
      done(await oneTap(page), errors);
      await ctx.close();
    });
    job('depois do formulário', engine, '/contato/', async (base, done) => {
      const { ctx, page, errors } = await session(engine);
      await page.goto(base + '/contato/', { waitUntil: 'load' }); await page.waitForTimeout(1500);
      await page.locator('input[name="nome"]').tap(); await page.keyboard.type('Teste');
      done(await oneTap(page), errors);
      await close(page); await page.waitForTimeout(400);
      await page.locator('input[name="email"]').tap(); await page.evaluate(() => document.activeElement.blur()); await page.waitForTimeout(80);
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      done(await oneTap(page), errors);
      await ctx.close();
    });
    // 5. dedo que escorrega um pouco no toque
    if (engine === 'Android') for (const [dx, dy] of [[3, 10], [4, 18], [16, 6], [2, 22]]) {
      job('dedo escorregando', engine, '/sobre/', async (base, done) => {
        const { ctx, page, errors } = await session(engine, { slow: false });
        await page.goto(base + '/sobre/', { waitUntil: 'load' }); await page.waitForTimeout(1200);
        done(await oneTap(page, { tap: () => slippyTap(page, dx, dy), settle: 800 }), errors);
        await ctx.close();
      });
    }
  }
  await pool(jobs, workers, {});
}

for (const b of Object.values(engines)) await (await b).close();

const summary = {};
const median = (l) => (l.length ? [...l].sort((a, b) => a - b)[l.length >> 1] : null);
for (const { label } of versions) {
  const mine = results.filter((r) => r.version === label);
  const table = {};
  for (const r of mine) {
    const k = `${r.scenario} | ${r.engine}`;
    table[k] ??= { toques: 0, falhas: 0, semMovimento: 0, latencias: [] };
    table[k].toques++;
    if (!r.ok) table[k].falhas++;
    else if (!r.animated) table[k].semMovimento++;
    if (r.latency != null) table[k].latencias.push(r.latency);
  }
  const total = mine.length, failed = mine.filter((r) => !r.ok).length, still = mine.filter((r) => r.ok && !r.animated).length;
  const never = mine.filter((r) => !r.ok && !String(r.why).startsWith('demorou')).length;
  const all = mine.flatMap((r) => (r.latency != null ? [r.latency] : []));
  console.log(`\n=== ${label}`);
  console.log('cenário | aparelho'.padEnd(48), 'toques  1º toque falhou  abriu sem movimento  resposta (mediana / pior)');
  for (const [k, v] of Object.entries(table).sort()) {
    const l = v.latencias.sort((a, b) => a - b);
    console.log(k.padEnd(47), String(v.toques).padStart(5), `${v.falhas} (${Math.round((100 * v.falhas) / v.toques)}%)`.padStart(16), String(v.semMovimento).padStart(15), `${l.length ? `${median(l)} / ${l.at(-1)} ms` : '—'}`.padStart(24));
  }
  console.log(`TOTAL ${label}: ${total} toques · primeiro toque falhou em ${failed} (${((100 * failed) / total).toFixed(1)}%), dos quais ${never} não abriram ou fecharam sozinhos · abriu sem movimento em ${still} (${((100 * still) / total).toFixed(1)}%) · resposta mediana ${median(all)} ms`);
  summary[label] = { toques: total, falhas: failed, naoAbriuOuFechou: never, semMovimento: still, respostaMediana: median(all), cenarios: Object.fromEntries(Object.entries(table).map(([k, { latencias, ...v }]) => [k, { ...v, respostaMediana: median(latencias) }])) };
}
if (mode === 'taxa') {
  fs.mkdirSync('qa/rodada-7', { recursive: true });
  fs.writeFileSync(`qa/rodada-7/menu-taxa-${versions.map((v) => v.label).join('-e-')}.json`, JSON.stringify(summary, null, 2));
}
const failed = results.filter((r) => !r.ok).length, still = results.filter((r) => r.ok && !r.animated).length;
if (mode === 'todas' && (failed || still)) process.exit(1);
