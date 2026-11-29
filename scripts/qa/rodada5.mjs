// Validação de ponta a ponta da rodada 5 (B-1 a B-7). Uso:
//   node scripts/qa/rodada5.mjs [base-url] [blocos separados por vírgula]
// O consentimento com GA4 e Meta Pixel é testado à parte (consentimento.mjs), em um build com IDs falsos.
import { chromium } from 'playwright';
import fs from 'node:fs';

const base = (process.argv[2] || 'http://localhost:3001').replace(/\/$/, '');
const only = process.argv[3] ? process.argv[3].split(',') : null;
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || 'msedge' });
let passed = 0;
const failures = [];
const noise = [];
const ok = (cond, label, extra = '') => { if (cond) passed++; else { failures.push(label); console.log(`FALHA ${label} ${extra}`); } };
const sleep = (page, ms) => page.waitForTimeout(ms);

async function open(path = '/', { w = 1440, h = 900, reduced = false, js = true, consent = true } = {}) {
  const touch = w < 768;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, reducedMotion: reduced ? 'reduce' : 'no-preference', javaScriptEnabled: js });
  // o aviso de cookies já respondido, salvo quando o teste é sobre ele
  if (consent) await ctx.addInitScript(() => { try { localStorage.setItem('eletrix-consentimento', JSON.stringify({ analytics: false, marketing: false, version: 1, date: new Date().toISOString() })); } catch {} });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => noise.push(`${path} ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') noise.push(`${path} ${m.text()}`); });
  page.on('response', (r) => { if (r.status() >= 400 && !/nao-existe/.test(r.url())) noise.push(`${r.status()} ${r.url()}`); });
  await page.goto(base + path, { waitUntil: js ? 'networkidle' : 'load' });
  // sem JavaScript, ainda há a abertura do hero em CSS: espera ela terminar
  await sleep(page, js ? 700 : 1800);
  return { ctx, page };
}
/** rola até y em passos, como uma pessoa, para as cenas serem montadas no caminho */
const glide = (page, y, ms = 500) => page.evaluate(async ([to, ms]) => {
  const from = scrollY, t0 = performance.now();
  await new Promise((r) => { const f = (t) => { const k = Math.min(1, (t - t0) / ms); scrollTo({ top: from + (to - from) * k, behavior: 'instant' }); k < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); });
}, [y, ms]);
const topOf = (page, sel) => page.evaluate((s) => document.querySelector(s).getBoundingClientRect().top + scrollY, sel);
async function block(name, run) {
  if (only && !only.includes(name)) return;
  console.log(`\n## ${name}`);
  try { await run(); } catch (e) { failures.push(`${name}: ${e.message.split('\n')[0]}`); console.log('ERRO', e.message.split('\n').slice(0, 4).join(' ')); }
}

await block('B-1 hero no celular', async () => {
  for (const [w, h, drop] of [[375, 548, 0], [375, 667, 62], [390, 664, 62], [390, 844, 62], [393, 660, 62], [393, 852, 62], [412, 915, 62], [430, 746, 62], [430, 932, 62], [440, 790, 62]]) {
    const { ctx, page } = await open('/', { w, h });
    const m = await page.evaluate(() => {
      const cli = [...document.querySelectorAll('.hero dt')].find((d) => d.textContent === 'clientes').getBoundingClientRect();
      const frame = document.querySelector('.hero-photo .cover-frame').getBoundingClientRect(), media = document.querySelector('.hero-media').getBoundingClientRect();
      const numbers = [...document.querySelectorAll('.hero dd')].every((d) => d.getBoundingClientRect().bottom < innerHeight);
      const strip = [...document.querySelectorAll('p')].find((p) => p.textContent.startsWith('Quem já')).closest('section').getBoundingClientRect().top;
      const copy = getComputedStyle(document.querySelector('.hero-copy')).marginTop;
      return { cli: cli.bottom, numbers, strip, copy, media: media.height, ratio: frame.width / frame.height, wa: document.querySelector('.wa-button').getBoundingClientRect().top };
    });
    const got = Math.round(parseFloat(m.copy) + 88);
    ok(Math.abs(got - drop) <= 1, `B-1 ${w}x${h}: bloco desce ${drop}px`, `desceu ${got}`);
    ok(Math.abs(m.media - Math.min(560, Math.max(276, h - 386))) < 1.5 && Math.abs(m.ratio - 0.75) < 0.01, `B-1 ${w}x${h}: a foto não mudou (mesma altura e proporção)`, `${m.media} ${m.ratio}`);
    ok(m.numbers, `B-1 ${w}x${h}: números inteiros na primeira tela`, `clientes ${Math.round(m.cli)} de ${h}`);
    if (drop === 62) {
      ok(m.strip < h, `B-1 ${w}x${h}: a faixa de parceiros aparece no fim da tela`, `faixa em ${Math.round(m.strip)}`);
      ok(m.cli > h - 100 && m.cli < h - 55, `B-1 ${w}x${h}: "clientes" logo acima do botão do WhatsApp`, `clientes ${Math.round(m.cli)}, botão ${Math.round(m.wa)}`);
    }
    await ctx.close();
  }
});

await block('B-2 topo do celular', async () => {
  const { ctx, page } = await open('/', { w: 390, h: 844 });
  const s = await page.evaluate(() => ({ theme: document.querySelector('meta[name="theme-color"]').content, vp: document.querySelector('meta[name="viewport"]').content }));
  ok(s.theme.toLowerCase() === '#050b14' && s.vp.includes('viewport-fit=cover'), 'B-2: theme-color escuro e viewport-fit=cover');
  for (const y of [0, 900, 3000]) {
    await glide(page, y); await sleep(page, 500);
    const t = await page.evaluate(() => ({ strip: getComputedStyle(document.querySelector('.safe-top')).backgroundColor, header: getComputedStyle(document.querySelector('.site-header')).backgroundColor, y: scrollY }));
    ok(t.strip === 'rgb(5, 11, 20)' && (y === 0 || t.header === 'rgb(5, 11, 20)'), `B-2: topo opaco e escuro em y=${y}`, JSON.stringify(t));
  }
  await ctx.close();
});

await block('B-3 menu Operações', async () => {
  const { ctx, page } = await open('/');
  const nav = await page.locator('header nav[aria-label="Principal"]').innerText();
  ok(!/Estações|Portfólio|Suporte/.test(nav) && /Operações/.test(nav), 'B-3: sem itens soltos no menu', nav.replace(/\n/g, ' '));
  const button = page.getByRole('button', { name: 'Operações' });
  const expanded = () => button.getAttribute('aria-expanded');
  await button.hover(); await sleep(page, 300);
  ok(await expanded() === 'true' && await page.locator('#menu-operacoes a').count() === 2, 'B-3: abre ao passar o mouse, com dois itens');
  await page.mouse.move(700, 600); await sleep(page, 500);
  ok(await expanded() === 'false', 'B-3: fecha ao tirar o mouse');
  await button.click(); await sleep(page, 200); await page.mouse.click(900, 700); await sleep(page, 300);
  ok(await expanded() === 'false', 'B-3: fecha com clique fora');
  await button.focus(); await page.keyboard.press('Enter'); await sleep(page, 200);
  ok(await expanded() === 'true', 'B-3: abre com Enter');
  await page.keyboard.press('Tab');
  ok(await page.evaluate(() => document.activeElement.closest('#menu-operacoes') !== null), 'B-3: Tab entra no menu');
  await page.keyboard.press('Escape'); await sleep(page, 200);
  ok(await expanded() === 'false' && await page.evaluate(() => document.activeElement.textContent.includes('Operações')), 'B-3: Esc fecha e devolve o foco');
  await page.keyboard.press('Space'); await sleep(page, 200);
  ok(await expanded() === 'true', 'B-3: abre com Espaço');
  await page.keyboard.press('Escape');
  await button.focus(); await page.keyboard.press('Enter'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await sleep(page, 200);
  ok(await expanded() === 'false', 'B-3: fecha quando o foco sai pelo teclado');
  // um menu de cada vez
  await page.getByRole('button', { name: 'Soluções', exact: true }).hover(); await sleep(page, 200); await button.hover(); await sleep(page, 300);
  ok(await page.getByRole('button', { name: 'Soluções', exact: true }).getAttribute('aria-expanded') === 'false', 'B-3: só um menu aberto por vez');
  for (const [name, sel] of [['Estações', '#estacoes'], ['Portfólio', '#portfolio']]) {
    await button.click(); await sleep(page, 150);
    if (await expanded() !== 'true') await button.click();
    await page.locator('#menu-operacoes').getByRole('link', { name }).click(); await sleep(page, 2200);
    const top = await page.evaluate((s) => document.querySelector(s).getBoundingClientRect().top, sel);
    ok(Math.abs(top - 72) < 30 && await expanded() === 'false', `B-3: "${name}" leva à seção e fecha o menu`, `topo em ${Math.round(top)}`);
    ok(await button.getAttribute('data-lit') !== null, `B-3: "Operações" acende na seção ${name}`);
  }
  await glide(page, 0); await sleep(page, 400);
  ok(await button.getAttribute('data-lit') === null, 'B-3: "Operações" apaga fora das seções');
  await ctx.close();
  for (const w of [1024, 1280, 1440]) {
    const other = await open('/', { w, h: 800 });
    const fits = await other.page.evaluate(() => { const r = [...document.querySelectorAll('header nav > *, header .container-x > *')].map((e) => e.getBoundingClientRect()).filter((r) => r.width); return r.every((x) => x.left >= 0 && x.right <= innerWidth) && [...document.querySelectorAll('header nav > *')].every((e) => e.getBoundingClientRect().height < 45); });
    ok(fits, `B-3: cabeçalho sem aperto em ${w}px`);
    await other.ctx.close();
  }
  const m = await open('/', { w: 390, h: 844 });
  await m.page.getByRole('button', { name: 'Abrir menu' }).tap(); await sleep(m.page, 600);
  const group = m.page.locator('#menu-mobile').getByRole('button', { name: 'Operações' });
  ok(await group.getAttribute('aria-expanded') === 'false' && await m.page.locator('#menu-mobile').getByRole('link', { name: /Suporte/ }).count() === 1, 'B-3/B-4: gaveta com o grupo fechado e o Suporte');
  await group.tap(); await sleep(m.page, 300);
  ok(await group.getAttribute('aria-expanded') === 'true' && await m.page.locator('#gaveta-operacoes a').count() === 2, 'B-3: grupo da gaveta abre com os dois itens');
  await m.page.locator('#gaveta-operacoes').getByRole('link', { name: 'Portfólio' }).tap(); await sleep(m.page, 2200);
  const top = await m.page.evaluate(() => document.querySelector('#portfolio').getBoundingClientRect().top);
  ok(Math.abs(top - 72) < 30 && await m.page.locator('.drawer').getAttribute('data-open') === 'false', 'B-3: gaveta leva ao portfólio e fecha', `${Math.round(top)}`);
  await m.ctx.close();
});

await block('B-4 suporte e contato', async () => {
  const { ctx, page } = await open('/contato/');
  ok(await page.locator('header a[href$="/suporte/"]').count() === 0, 'B-4: sem botão Suporte no cabeçalho do computador');
  for (const [id, items] of [['comercial', ['wa.me/5511965755730', 'mailto:contato@eletrix5.com.br']], ['suporte', ['tel:08004441044', 'wa.me/5511919552120']]]) {
    const group = page.locator(`section[aria-labelledby="canais-${id}"]`);
    const hrefs = await group.locator('a').evaluateAll((a) => a.map((x) => x.getAttribute('href')));
    ok(await group.isVisible() && items.every((i, n) => hrefs[n]?.includes(i)), `B-4: grupo ${id} com os dois canais`, hrefs.join(' '));
  }
  const text = await page.locator('main').innerText();
  ok(['0800 444 1044', '+55 11 91955-2120', '+55 11 96575-5730', 'das 8h às 20h', '24 horas'].every((t) => text.includes(t)), 'B-4: números e horários na página');
  await ctx.close();
  const m = await open('/contato/', { w: 390, h: 844 });
  const tile = m.page.locator('ul[aria-label="Canais de contato"] a[href$="/suporte/"]');
  ok(await tile.isVisible() && await tile.locator('svg circle').count() >= 1, 'B-4: atalho de suporte com o ícone de atendimento');
  await tile.tap(); await sleep(m.page, 500);
  const popup = await m.page.evaluate(() => { const d = document.getElementById('suporte-popup'); return { open: d.open, links: [...d.querySelectorAll('a')].map((a) => a.getAttribute('href')) }; });
  ok(popup.open && popup.links.some((l) => l.startsWith('tel:0800')) && popup.links.some((l) => l.includes('wa.me/5511919552120')), 'B-4: o atalho abre o popup com Ligar e WhatsApp');
  await m.ctx.close();
});

await block('B-5 carrossel de prédios', async () => {
  for (const [w, h] of [[390, 844], [1440, 900], [1920, 1080]]) {
    const { ctx, page } = await open('/', { w, h });
    await glide(page, await topOf(page, '#portfolio') - 80); await sleep(page, 1800);
    const read = () => page.evaluate(() => {
      const slides = [...document.querySelectorAll('.carousel-slide')].map((s) => ({ i: +s.dataset.index, r: s.getBoundingClientRect() }));
      const visible = slides.filter((s) => s.r.right > 0 && s.r.left < innerWidth).sort((a, b) => a.r.left - b.r.left);
      const gaps = visible.slice(1).map((s, n) => s.r.left - visible[n].r.right);
      return { count: slides.length, first: visible[0].r.left, last: visible.at(-1).r.right, gaps, current: +document.querySelector('.carousel-slide[data-current]').dataset.index };
    });
    const a = await read();
    ok(a.count <= 9, `B-5 ${w}: poucos cartões no HTML`, `${a.count}`);
    ok(a.first <= 0 && a.last >= w - 1 && a.gaps.every((g) => g > 8 && g < 24), `B-5 ${w}: a fileira cobre a tela, sem buracos`, JSON.stringify(a.gaps.map(Math.round)));
    const pause = page.getByRole('button', { name: 'Pausar a passagem automática' });
    await pause.click();
    for (let n = 0; n < 17; n++) await page.getByRole('button', { name: 'Próximo prédio' }).click();
    await sleep(page, 1200);
    const b = await read();
    ok(b.current === (a.current + 17) % 15 && b.first <= 0 && b.last >= w - 1 && b.count <= 9, `B-5 ${w}: 17 avanços seguidos dão a volta sem buracos`, JSON.stringify([a.current, b.current, b.count]));
    await page.locator('.carousel').focus(); await page.keyboard.press('ArrowLeft'); await sleep(page, 900);
    ok((await read()).current === (b.current + 14) % 15, `B-5 ${w}: seta do teclado volta um`);
    const box = await page.locator('.carousel').boundingBox();
    const before = (await read()).current;
    await page.mouse.move(box.x + box.width * 0.75, box.y + 100); await page.mouse.down(); await page.mouse.move(box.x + box.width * 0.2, box.y + 100, { steps: 10 }); await page.mouse.up(); await sleep(page, 1100);
    const c = await read();
    ok(c.current !== before && c.first <= 0 && c.last >= w - 1, `B-5 ${w}: arraste troca de prédio`, `${before} -> ${c.current}`);
    if (w > 800) { await page.getByRole('button', { name: /Mostrar Arquipeo/ }).click(); await sleep(page, 1100); ok((await read()).current === 13, `B-5 ${w}: bolinha leva ao prédio`); }
    await page.getByRole('button', { name: 'Retomar a passagem automática' }).click();
    await page.mouse.move(5, 5); await page.evaluate(() => document.activeElement.blur());
    const auto = (await read()).current; await sleep(page, 4400);
    ok((await read()).current !== auto, `B-5 ${w}: a passagem automática continua`);
    ok(await page.locator('#portfolio ul.sr-only li').count() === 15, `B-5 ${w}: os 15 prédios disponíveis para leitores de tela e buscadores`);
    await ctx.close();
  }
});

/** estado de cada cena, lido na própria página */
const states = {
  cases: () => [...document.querySelectorAll('[data-card]')].map((c) => new DOMMatrix(getComputedStyle(c).transform).m42).reduce((a, b) => a + Math.abs(b), 0),
  journey: () => [...document.querySelectorAll('.journey-fill')].reduce((s, f) => { const m = new DOMMatrix(getComputedStyle(f).transform); return s + (innerWidth >= 1024 ? m.a : m.d); }, 0),
  app: () => Number(document.querySelector(innerWidth >= 1024 ? '.charge-ring [data-value]' : '.charge-bar [data-value]').textContent),
  cable: () => new DOMMatrix(getComputedStyle(document.querySelector('.cable-fill')).transform).d,
  it41: () => [...document.querySelectorAll('.it41-card')].reduce((s, c) => s + Math.abs(new DOMMatrix(getComputedStyle(c).transform).m41), 0),
  network: () => document.querySelectorAll('[data-chips] li[data-lit]').length + Number(document.querySelector('[data-count="300"]').textContent) / 300,
  buildings: () => Math.abs(new DOMMatrix(getComputedStyle(document.querySelector('.carousel-stage')).transform).m42),
  why: () => Math.abs(new DOMMatrix(getComputedStyle(document.querySelector('.why-curtain-left')).transform).m41),
  switch: () => [...document.querySelectorAll('.switch-card li > :first-child')].reduce((s, i) => s + Math.abs(new DOMMatrix(getComputedStyle(i).transform).a), 0),
  voices: () => [...document.querySelectorAll('.mk i')].reduce((s, i) => s + new DOMMatrix(getComputedStyle(i).transform).a, 0),
  closing: () => 1 - Math.abs(parseFloat(getComputedStyle(document.querySelector('.seal path.seal-arc')).strokeDashoffset)),
};
const sceneSelector = (name) => `[data-scene="${name}"]`;

await block('B-6 cenas ligadas à rolagem', async () => {
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const { ctx, page } = await open('/', { w, h });
    await page.mouse.move(3, 400); await sleep(page, 2600);
    for (const name of Object.keys(states)) {
      const top = await topOf(page, sceneSelector(name));
      // antes: a cena fora da tela, logo abaixo; no começo: topo a 97%; depois: já bem acima
      await glide(page, Math.max(0, top - h * 1.3), 400); await sleep(page, 900);
      await glide(page, Math.max(0, top - h * 0.99), 300); await sleep(page, 1300);
      const start = await page.evaluate(states[name]);
      const end = name === 'closing' || name === 'voices' ? top - h * 0.02 : name === 'cable' ? top + h * 0.35 : name === 'journey' && w < 700 ? top + h * 0.35 : top - h * 0.02;
      const middle = (top - h * 0.99 + end) / 2;
      await glide(page, middle, 500); await sleep(page, 1300);
      const mid = await page.evaluate(states[name]);
      await glide(page, end, 500); await sleep(page, 1700);
      const done = await page.evaluate(states[name]);
      await glide(page, middle, 500); await sleep(page, 1700);
      const back = await page.evaluate(states[name]);
      await glide(page, Math.max(0, top - h * 0.99), 500); await sleep(page, 1700);
      const rewound = await page.evaluate(states[name]);
      const span = Math.abs(done - start);
      ok(span > 0.4, `B-6 ${w} ${name}: avança ao descer`, `${start.toFixed(2)} -> ${done.toFixed(2)}`);
      ok(Math.abs(back - done) > span * 0.03 || Math.abs(mid - done) <= span * 0.03, `B-6 ${w} ${name}: volta ao subir um pouco`, `fim ${done.toFixed(2)} volta ${back.toFixed(2)}`);
      ok(Math.abs(rewound - start) <= Math.max(span * 0.12, 0.35), `B-6 ${w} ${name}: desfaz por inteiro, sem pulo ao começar`, `início ${start.toFixed(2)} desfeito ${rewound.toFixed(2)}`);
      await glide(page, end, 300);
    }
    ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `B-6 ${w}: sem rolagem horizontal`);
    await ctx.close();
  }
});

await block('B-6 chegada pelo menu e endereço direto', async () => {
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    for (const [hash, check, min] of [['it-41', () => [...document.querySelectorAll('.it41-card figcaption')].map((f) => +getComputedStyle(f).opacity)[0], 0.95], ['sindicos', () => document.querySelectorAll('.journey > li[data-lit], .journey:not([data-armed]) > li').length, 1], ['estacoes', () => Number(document.querySelector('[data-count="300"]').textContent), 290], ['vaga', () => +getComputedStyle(document.querySelector('#vaga li')).opacity, 1]]) {
      const { ctx, page } = await open(`/#${hash}`, { w, h });
      await sleep(page, 3200);
      const v = await page.evaluate(check);
      ok(v >= min, `B-6 ${w} /#${hash} aberto direto: conteúdo pronto`, `${v}`);
      await ctx.close();
    }
  }
  const { ctx, page } = await open('/');
  await page.mouse.move(3, 400); await sleep(page, 2600);
  await page.getByRole('button', { name: 'Operações' }).click();
  await page.locator('#menu-operacoes').getByRole('link', { name: 'Estações' }).click(); await sleep(page, 3000);
  const s = await page.evaluate(() => ({ n: Number(document.querySelector('[data-count="300"]').textContent), top: document.querySelector('#estacoes').getBoundingClientRect().top }));
  ok(s.n >= 285 && Math.abs(s.top - 72) < 30, 'B-6: pelo menu, o mapa chega pronto e no lugar', JSON.stringify(s));
  await ctx.close();
});

await block('B-6 cedo demais', async () => {
  const { ctx, page } = await open('/');
  await page.mouse.move(3, 400); await sleep(page, 2600);
  const titles = await page.locator('[data-reveal="title"]').count();
  let early = 0;
  for (let i = 0; i < titles; i++) {
    const el = page.locator('[data-reveal="title"]').nth(i);
    const top = await el.evaluate((e) => e.getBoundingClientRect().top + scrollY);
    if (top < 1400) continue;
    await glide(page, top - 900 * 0.9, 300); await sleep(page, 350);
    if (!await el.evaluate((e) => e.classList.contains('rv-wait'))) early++;
    await glide(page, top - 900 * 0.7, 200); await sleep(page, 1300);
    ok(await el.evaluate((e) => !e.classList.contains('rv-wait')), `B-6: título ${i} aparece ao chegar`);
  }
  ok(early === 0, 'B-6: nenhum título se revela com o topo ainda a 90% da tela', `${early}`);
  await ctx.close();
});

await block('Contraste e carregamento', async () => {
  const { ctx, page } = await open('/');
  const scripts = [];
  page.on('request', (r) => { if (r.url().endsWith('.js')) scripts.push(r.url()); });
  await sleep(page, 4000);
  ok(await page.evaluate(() => !document.querySelector('[data-scene-ready]')), 'B-6: sem interação, nenhuma cena (nem o GSAP) carrega');
  await page.mouse.move(40, 400); await sleep(page, 3500);
  ok(await page.evaluate(() => document.querySelectorAll('[data-scene-ready]').length === document.querySelectorAll('[data-scene]').length), 'B-6: na primeira interação, todas as cenas são montadas');
  // com as cenas no estado inicial, nenhum texto fica esmaecido abaixo do contraste legível
  const faded = await page.evaluate(() => [...document.querySelectorAll('main h2, main h3, main li, main p')].filter((e) => { if (e.closest('.sr-only, [aria-hidden="true"], figcaption, .app-grid')) return false; let o = 1; for (let n = e; n && n !== document.body; n = n.parentElement) o *= +getComputedStyle(n).opacity; return o > 0.02 && o < 0.58; }).map((e) => e.textContent.slice(0, 30)));
  ok(faded.length === 0, 'B-6: nenhum texto esmaecido nas cenas', faded.slice(0, 5).join(' | '));
  await ctx.close();
});

await block('Movimento reduzido', async () => {
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const { ctx, page } = await open('/', { w, h, reduced: true });
    await page.mouse.move(3, 400); await sleep(page, 2600);
    const snapshot = () => page.evaluate(() => [...document.querySelectorAll('[data-card], .case-parallax, .hub-parallax, .app-rise, .it41-card, .carousel-stage, .why-zoom, .why-inset, .why-body, .switch-card, .vaga-photo, .journey-fill, .cable-fill, .hero-zoom, .hero-lift, .closing > section, .ring-half i, .bar-fill, .map-base, .seal-in')].map((e) => { const s = getComputedStyle(e); return `${s.transform}|${s.opacity}|${s.animationName}`; }).join(';'));
    const first = await snapshot();
    const height = await page.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y < height; y += h * 0.7) { await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y); await sleep(page, 60); }
    await sleep(page, 600);
    ok(await snapshot() === first, `Reduzido ${w}: nada se move com a rolagem`);
    const loaded = await page.evaluate(() => performance.getEntriesByType('resource').filter((r) => r.name.endsWith('.js')).length);
    ok(await page.evaluate(() => !document.querySelector('[data-scene-ready]')), `Reduzido ${w}: nenhuma cena montada`, `${loaded} scripts`);
    const final = await page.evaluate(() => ({ count: document.querySelector('[data-count="300"]').textContent, ring: document.querySelector('.charge-bar [data-value]').textContent, wait: document.querySelectorAll('.rv-wait').length }));
    ok(final.count === '300' && final.ring === '100' && final.wait === 0, `Reduzido ${w}: tudo no estado final`, JSON.stringify(final));
    await ctx.close();
  }
});

await block('Sem JavaScript', async () => {
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const { ctx, page } = await open('/', { w, h, js: false });
    const hidden = await page.evaluate(() => [...document.querySelectorAll('main h1, main h2, main h3, main li, main figcaption, main p')].filter((e) => { if (e.closest('.sr-only, details:not([open]), noscript, [aria-hidden="true"]') || !e.getClientRects().length) return false; for (let n = e; n && n !== document.body; n = n.parentElement) if (+getComputedStyle(n).opacity < 0.9) return true; return false; }).map((e) => e.textContent.slice(0, 40)));
    ok(hidden.length === 0, `Sem JS ${w}: nenhum texto escondido`, hidden.slice(0, 5).join(' | '));
    ok(await page.locator('.map-base').isVisible() && await page.locator('.map-figure noscript, .map-figure img.map-pins').count() >= 1, `Sem JS ${w}: mapa presente`);
    await ctx.close();
  }
});

await block('B-7 cookies', async () => {
  for (const [w, h] of [[1440, 900], [390, 844], [360, 640]]) {
    const { ctx, page } = await open('/', { w, h, consent: false });
    const external = [];
    page.on('request', (r) => { if (!r.url().startsWith(base)) external.push(r.url()); });
    await sleep(page, 900);
    const bar = page.getByRole('region', { name: 'Aviso de cookies' });
    ok(await bar.isVisible(), `B-7 ${w}: aviso na primeira visita`);
    const m = await page.evaluate(() => {
      const bar = document.querySelector('.consent-bar').getBoundingClientRect(), wa = document.querySelector('.wa-button').getBoundingClientRect();
      const buttons = [...document.querySelectorAll('.consent-bar button')].map((b) => { const r = b.getBoundingClientRect(), s = getComputedStyle(b); return [Math.round(r.height), s.backgroundColor, s.color, s.borderColor, s.fontSize, s.fontWeight].join(); });
      const h1 = document.querySelector('#hero-t').getBoundingClientRect();
      return { overlap: !(wa.right <= bar.left || wa.left >= bar.right || wa.bottom <= bar.top || wa.top >= bar.bottom), buttons, tall: bar.height / innerHeight, covers: h1.bottom > bar.top && h1.left < bar.right && h > 700, min: Math.min(...[...document.querySelectorAll('.consent-bar button')].map((b) => b.getBoundingClientRect().height)) };
    });
    ok(!m.overlap, `B-7 ${w}: botão do WhatsApp fora do aviso`);
    ok(m.buttons.length === 3 && new Set(m.buttons).size === 1 && m.min >= 44, `B-7 ${w}: três botões iguais e fáceis de tocar`, m.buttons.join(' / '));
    ok(m.tall < 0.34, `B-7 ${w}: aviso compacto`, `${Math.round(m.tall * 100)}% da tela`);
    await bar.getByRole('button', { name: 'Personalizar' }).click(); await sleep(page, 500);
    const dialog = page.getByRole('dialog', { name: 'Preferências de cookies' });
    ok(await dialog.isVisible() && await dialog.getByRole('switch').count() === 2 && !(await dialog.getByRole('switch').first().isChecked()), `B-7 ${w}: painel com categorias desligadas por padrão`);
    await page.keyboard.press('Escape'); await sleep(page, 400);
    ok(!(await dialog.isVisible()) && await bar.isVisible() && await page.evaluate(() => document.activeElement.textContent === 'Personalizar'), `B-7 ${w}: Esc fecha sem decidir e devolve o foco`);
    await bar.getByRole('button', { name: 'Personalizar' }).click(); await sleep(page, 300);
    await dialog.getByRole('switch', { name: 'Análise e estatísticas' }).check();
    await dialog.getByRole('button', { name: 'Salvar escolhas' }).click(); await sleep(page, 400);
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('eletrix-consentimento')));
    ok(saved.analytics === true && saved.marketing === false && saved.version === 1 && !Number.isNaN(Date.parse(saved.date)), `B-7 ${w}: escolha guardada com data e versão`, JSON.stringify(saved));
    ok(await bar.count() === 0, `B-7 ${w}: aviso some depois da escolha`);
    await page.reload({ waitUntil: 'networkidle' }); await sleep(page, 1700);
    ok(await bar.count() === 0, `B-7 ${w}: não pergunta de novo`);
    await page.goto(base + '/sobre/', { waitUntil: 'networkidle' }); await sleep(page, 1300);
    await page.getByRole('contentinfo').getByRole('button', { name: 'Preferências de cookies' }).click(); await sleep(page, 400);
    ok(await dialog.isVisible() && await dialog.getByRole('switch', { name: 'Análise e estatísticas' }).isChecked(), `B-7 ${w}: rodapé reabre o painel com a escolha`);
    await dialog.getByRole('button', { name: 'Recusar' }).click(); await sleep(page, 300);
    ok(await page.evaluate(() => JSON.parse(localStorage.getItem('eletrix-consentimento')).analytics) === false, `B-7 ${w}: recusar grava só os necessários`);
    ok(!external.some((u) => /google|facebook|doubleclick/.test(u)), `B-7 ${w}: nenhum pedido a terceiros`, external.join(' '));
    await ctx.close();
  }
  const { ctx, page } = await open('/politica-de-privacidade/');
  const text = await page.locator('main').innerText();
  ok(['eletrix-consentimento', '_ga', '_fbp', 'Última atualização: 29 de novembro de 2026', 'Encarregado', 'contato@eletrix5.com.br'].every((t) => text.includes(t)), 'B-7.2: política com a seção de cookies, data e canal');
  await ctx.close();
});

await block('B-7 formulários', async () => {
  const { ctx, page } = await open('/contato/');
  const posts = [];
  let fail = false;
  await page.route('https://formsubmit.co/**', async (r) => { posts.push(r.request().postDataJSON()); await new Promise((x) => setTimeout(x, 700)); await r.fulfill({ status: fail ? 500 : 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ success: String(!fail) }) }); });
  const form = page.locator('form');
  ok(await form.locator('input[type="checkbox"]').count() === 0 && (await form.innerText()).includes('Ao enviar, você concorda com a nossa Política de privacidade'), 'B-7.3: linha de privacidade sob o botão, sem caixa obrigatória');
  const fill = async () => {
    await form.getByLabel('Seu nome').fill('Teste'); await form.getByLabel('Telefone ou WhatsApp').fill('11900000000'); await form.getByLabel('E-mail').fill('teste@exemplo.com');
    await form.getByLabel('Empresa ou empreendimento').fill('Teste'); await form.getByLabel('Endereço').fill('Rua Teste, 1'); await form.getByLabel('Tenho interesse em').selectOption({ index: 1 });
  };
  await page.reload({ waitUntil: 'networkidle' }); await fill();
  await form.getByRole('button', { name: /Agendar/ }).click(); await sleep(page, 300);
  ok(posts.length === 0 && await page.getByText('Foi rápido demais').isVisible(), 'B-7.3: envio rápido demais é segurado, com aviso');
  await sleep(page, 3000); fail = true;
  await form.getByRole('button', { name: /Agendar/ }).click(); await sleep(page, 200);
  ok(await form.getByRole('button', { name: /Enviando/ }).isDisabled() && await page.locator('.spinner').isVisible(), 'B-7.3: estado de envio');
  await sleep(page, 1000);
  ok(await page.getByText('Não foi possível enviar agora').isVisible() && await form.locator('a[href^="https://wa.me/"]').count() === 1 && await form.getByLabel('Seu nome').inputValue() === 'Teste', 'B-7.3: erro com saída pelo WhatsApp e dados mantidos');
  fail = false;
  await form.getByRole('button', { name: /Agendar/ }).click(); await sleep(page, 1300);
  ok(await page.getByText('Recebemos a sua mensagem.').isVisible() && await page.evaluate(() => document.activeElement.getAttribute('role') === 'status'), 'B-7.3: sucesso anunciado, com foco');
  ok(posts.length === 2 && posts[1]['Aviso de privacidade'] && !('Consentimento LGPD' in posts[1]), 'B-7.3: dados enviados sem a antiga caixa');
  await ctx.close();
  const trap = await open('/contato/');
  let sent = 0;
  await trap.page.route('https://formsubmit.co/**', (r) => { sent++; r.abort(); });
  await trap.page.locator('input[name="_honey"]').evaluate((e) => { e.value = 'robô'; });
  await trap.page.locator('form button[type="submit"]').click(); await sleep(trap.page, 500);
  ok(sent === 0, 'B-7.3: campo-armadilha preenchido não envia nada');
  await trap.ctx.close();
});

await block('B-7.4 acabamentos', async () => {
  const pages = Object.keys(JSON.parse(fs.readFileSync('src/data/pages.json', 'utf8')));
  const { ctx, page } = await open('/');
  await page.keyboard.press('Tab');
  const skip = await page.evaluate(() => { const a = document.activeElement, r = a.getBoundingClientRect(); return { text: a.textContent.trim(), visible: r.width > 40 && r.top >= 0 && r.left >= 0 }; });
  ok(skip.text === 'Pular para o conteúdo' && skip.visible, 'B-7.4: primeiro Tab mostra "Pular para o conteúdo"');
  await page.keyboard.press('Enter'); await sleep(page, 400);
  ok(await page.evaluate(() => document.activeElement.id === 'conteudo'), 'B-7.4: o atalho leva o foco ao conteúdo');
  await page.evaluate(() => scrollTo({ top: 5000, behavior: 'instant' })); await sleep(page, 300);
  ok(await page.locator('.to-top[data-show]').count() === 0, 'B-7.4: descendo, o "voltar ao topo" não aparece');
  for (let y = 4900; y > 4400; y -= 100) { await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y); await sleep(page, 60); }
  await sleep(page, 500);
  ok(await page.locator('.to-top[data-show]').isVisible(), 'B-7.4: subindo, aparece');
  const apart = await page.evaluate(() => { const a = document.querySelector('.to-top').getBoundingClientRect(), b = document.querySelector('.wa-float').getBoundingClientRect(); return a.right < b.left - 100; });
  ok(apart, 'B-7.4: longe do botão do WhatsApp');
  await page.locator('.to-top').click(); await sleep(page, 2500);
  ok(await page.evaluate(() => scrollY < 5), 'B-7.4: leva ao topo');
  await ctx.close();

  const html = new Map();
  for (const p of pages) html.set(p, await (await fetch(base + p)).text());
  const redirects = [...html].filter(([, h]) => /http-equiv="refresh"/i.test(h)).map(([p]) => p);
  const noCrumb = [...html].filter(([p, h]) => p !== '/' && !redirects.includes(p) && !h.includes('BreadcrumbList')).map(([p]) => p);
  ok(noCrumb.length === 0, 'B-7.4: migalhas com BreadcrumbList em todas as páginas internas', noCrumb.join(' '));
  let bad = 0;
  for (const [, h] of html) for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch { bad++; } }
  ok(bad === 0, 'B-7.4: dados estruturados são JSON válido', `${bad}`);
  ok(/"@type":\["Organization","LocalBusiness"\]/.test(html.get('/')) && /"opens":"08:00","closes":"20:00"/.test(html.get('/')) && /PostalAddress/.test(html.get('/contato/')), 'B-7.4: Organization e LocalBusiness com endereço e horários do suporte');
  const insecure = [...html].flatMap(([p, h]) => [...h.matchAll(/(?:href|src)="(http:\/\/(?!localhost)[^"]+)"/g)].map((m) => `${p} ${m[1]}`));
  ok(insecure.length === 0, 'B-7.4: nada em http', insecure.slice(0, 3).join(' '));
  const unsafe = [...html].flatMap(([p, h]) => [...h.matchAll(/<a [^>]*target="_blank"[^>]*>/g)].map((m) => m[0]).filter((a) => !/rel="[^"]*noopener/.test(a) && !/href="\//.test(a)).map((a) => `${p} ${a.slice(0, 80)}`));
  ok(unsafe.length === 0, 'B-7.4: links externos em nova aba com noopener', unsafe.slice(0, 3).join(' '));
  for (const f of ['/favicon.ico', '/apple-touch-icon.png', '/icon-192.png', '/icon-512.png', '/site.webmanifest', '/og/eletrix.png']) ok((await fetch(base + f)).status === 200, `B-7.4: ${f}`);

  const lost = await open('/nao-existe-esta-pagina/');
  ok(await lost.page.getByRole('heading', { name: 'Essa página não está por aqui.' }).isVisible() && await lost.page.getByRole('link', { name: 'Ir para a página inicial' }).isVisible() && await lost.page.locator('main a[href^="https://wa.me/"]').count() === 1, 'B-7.4: 404 com início e WhatsApp');
  await lost.page.getByLabel('O que você procurava?').fill('norma'); await sleep(lost.page, 300);
  ok(await lost.page.locator('main li[data-busca]:visible').count() === 1, 'B-7.4: busca da 404 filtra os caminhos');
  await lost.ctx.close();

  const print = await open('/adequacao-it-41/');
  await print.page.emulateMedia({ media: 'print' });
  const s = await print.page.evaluate(() => ({ header: getComputedStyle(document.querySelector('.site-header')).display, wa: getComputedStyle(document.querySelector('.wa-float')).display, bg: getComputedStyle(document.body).backgroundColor }));
  ok(s.header === 'none' && s.wa === 'none' && s.bg === 'rgb(255, 255, 255)', 'B-7.4: impressão limpa', JSON.stringify(s));
  await print.ctx.close();
});

await block('Teclado na home', async () => {
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const { ctx, page } = await open('/', { w, h });
    await sleep(page, 2000);
    const bad = [];
    let steps = 0;
    for (; steps < 220; steps++) {
      await page.keyboard.press('Tab'); await sleep(page, 60);
      // a rolagem até o foco é suave: confere depois que a página para
      for (let k = 0, last = -1, same = 0; k < 30 && same < 3; k++) { const y = await page.evaluate(() => scrollY); same = y === last ? same + 1 : 0; last = y; await sleep(page, 80); }
      const f = await page.evaluate(() => {
        const e = document.activeElement;
        if (!e || e === document.body) return { end: true };
        const s = getComputedStyle(e), r = e.getBoundingClientRect();
        // as opções de perfil do formulário são um rádio invisível sobre o rótulo, que é quem mostra o foco
        const shown = e.matches('input[type="radio"]') ? e.nextElementSibling : e;
        let op = 1; for (let n = shown; n; n = n.parentElement) op *= +getComputedStyle(n).opacity;
        const ringed = s.outlineStyle !== 'none' || s.boxShadow !== 'none' || e.matches('input,select,textarea');
        return { name: (e.getAttribute('aria-label') || e.textContent || e.tagName).trim().slice(0, 40), seen: r.width > 0 && r.bottom > 0 && r.top < innerHeight, op, ringed };
      });
      if (f.end) break;
      if (!f.ringed) bad.push(`sem contorno: ${f.name}`);
      if (!f.seen && !/Pular/.test(f.name)) bad.push(`fora da tela: ${f.name}`);
      if (f.op < 0.3 && !/Telas|cookies/.test(f.name)) bad.push(`transparente: ${f.name} ${f.op.toFixed(2)}`);
    }
    ok(steps > 60, `Teclado ${w}: percorre a home`, `${steps} paradas`);
    ok(bad.length === 0, `Teclado ${w}: foco sempre visível`, bad.slice(0, 6).join(' | '));
    await ctx.close();
  }
});

await block('Todas as páginas em oito larguras', async () => {
  const pages = Object.keys(JSON.parse(fs.readFileSync('src/data/pages.json', 'utf8')));
  for (const w of [360, 390, 430, 768, 1024, 1280, 1440, 1920]) {
    const { ctx, page } = await open('/', { w, h: 850 });
    const over = [];
    for (const p of pages) {
      await page.goto(base + p, { waitUntil: 'load' }); await sleep(page, 150);
      const d = await page.evaluate(() => ({ x: document.documentElement.scrollWidth - innerWidth, h1: document.querySelectorAll('h1').length }));
      if (d.x > 0 || d.h1 !== 1) over.push(`${p} ${d.x}px h1=${d.h1}`);
    }
    ok(over.length === 0, `${w}px: ${pages.length} páginas sem rolagem horizontal e com um h1`, over.slice(0, 5).join(' | '));
    await ctx.close();
  }
});

await browser.close();
console.log(`\n${passed} verificações ok, ${failures.length} falha(s)`);
for (const f of failures) console.log(` - ${f}`);
const relevant = [...new Set(noise)].filter((n) => !/formsubmit|ERR_ABORTED|status of 500|status of 404|nao-existe|Failed to load resource/.test(n));
console.log(relevant.length ? `Console e rede:\n${relevant.slice(0, 25).join('\n')}` : 'Console e rede sem erros');
process.exit(failures.length ? 1 : 0);
