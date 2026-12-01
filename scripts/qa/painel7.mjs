// Seção "Painel de gestão" (rodada 7). Uso: node scripts/qa/painel7.mjs [base-url] [--capturas]
// Em seis larguras: a seção vem depois do app, cabe na tela enquanto está parada, passa pelas três telas ao descer,
// volta ao subir, não estoura a largura; os links chegam nela; com movimento reduzido ela fica parada e os itens
// trocam a tela; as telas e o GSAP só são baixados quando precisam.
import { chromium, webkit, devices } from 'playwright';
import fs from 'node:fs';

const base = (process.argv[2] || 'http://localhost:4301').replace(/\/$/, '');
const shots = process.argv.includes('--capturas');
const out = 'qa/rodada-7';
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || 'msedge' });
const safari = await webkit.launch();
let passed = 0;
const failures = [];
const ok = (cond, label, extra = '') => { if (cond) passed++; else { failures.push(label); console.log(`FALHA ${label} ${extra}`); } };
const consented = () => { try { localStorage.setItem('eletrix-consentimento', JSON.stringify({ analytics: false, marketing: false, version: 1, date: new Date().toISOString() })); } catch {} };

async function open(path, options, engine = browser) {
  const ctx = await engine.newContext(options);
  await ctx.addInitScript(consented);
  const page = await ctx.newPage();
  const noise = [], requests = [];
  page.on('pageerror', (e) => noise.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') noise.push(m.text()); });
  page.on('response', (r) => { if (r.status() >= 400) noise.push(`${r.status()} ${r.url()}`); requests.push(r.url()); });
  await page.goto(base + path, { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  return { ctx, page, noise, requests };
}
const glide = (page, y, ms = 700) => page.evaluate(async ([to, ms]) => {
  const from = scrollY, t0 = performance.now();
  await new Promise((r) => { const f = (t) => { const k = Math.min(1, (t - t0) / ms); scrollTo({ top: from + (to - from) * k, behavior: 'instant' }); k < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); });
}, [y, ms]);
/** Posição de rolagem em que o trecho parado está na fração `p`. */
const at = (page, p) => page.evaluate((p) => {
  const t = document.querySelector('.pn-trilho'), s = document.querySelector('.pn-palco');
  return Math.round(t.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(s).top) + p * (t.offsetHeight - s.offsetHeight));
}, p);
const read = (page) => page.evaluate(() => {
  const el = document.getElementById('painel'), stage = el.querySelector('.pn-palco');
  const r = (n) => n.getBoundingClientRect();
  const tall = el.querySelector('.pn-ui')?.dataset.l;
  const view = el.querySelector('.pn-view'), track = el.querySelector('.pn-track');
  const shown = [...el.querySelectorAll('.pn-ficha')].filter((n) => +getComputedStyle(n).opacity > 0.9);
  const header = r(document.querySelector('.site-header')).bottom;
  return {
    fase: el.dataset.fase, item: el.dataset.item, layout: tall,
    flags: ['vivo', 'ligado', 'pins', 'aviso', 'barras', 'linhas', 'exportar'].filter((a) => el.hasAttribute(`data-${a}`)),
    page: track && view ? -(r(track).top - r(view).top) / r(view).height : null,
    stage: { top: r(stage).top, title: r(el.querySelector('.pn-titulo')).top - header, bottom: innerHeight - r(el.querySelector('.pn-itens')).bottom, device: r(el.querySelector('.pn-moldura')).width },
    cards: shown.map((n) => ({ f: n.dataset.f, left: r(n).left, right: innerWidth - r(n).right, top: r(n).top - header, bottom: innerHeight - r(n).bottom, text: n.innerText.replace(/\s+/g, ' ') })),
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    lid: getComputedStyle(el.querySelector('.pn-tampa')).transform, off: +getComputedStyle(el.querySelector('.pn-apagada')).opacity,
    pinsVisible: [...el.querySelectorAll('.pn-pin')].filter((n) => +getComputedStyle(n).opacity > 0.9).length,
    clipped: [...el.querySelectorAll('.pn-ficha-valor')].filter((n) => n.scrollWidth > n.clientWidth + 1).length,
  };
});

const sizes = [[320, 568], [360, 740], [390, 844], [390, 664], [768, 1024], [1024, 768], [1280, 720], [1440, 900], [1920, 950]];
for (const [w, h] of sizes) {
  const touch = w < 768;
  const label = `${w}x${h}`;
  console.log(`## ${label}`);
  const { ctx, page, noise, requests } = await open('/', { viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, deviceScaleFactor: touch ? 2 : 1 });
  ok(!requests.some((u) => /painel-visao/.test(u)), `${label}: a imagem de reserva não é baixada com JavaScript`);
  ok(await page.evaluate(() => !document.querySelector('.pn-ui')), `${label}: as telas não são montadas na abertura`);
  ok(await page.evaluate(() => { const s = [...document.querySelectorAll('main > section, main > div')]; const i = s.findIndex((e) => e.id === 'painel'); return i > 0 && Boolean(s[i - 1].querySelector('#app')) && s[i + 1].id === 'vaga'; }), `${label}: a seção vem logo depois do app`);
  await page.mouse.move(3, 300);
  await page.waitForTimeout(900);
  const startY = await at(page, 0);
  await glide(page, startY - h * 1.6, 600); await page.waitForTimeout(500);
  await glide(page, startY - h * 0.45, 600); await page.waitForTimeout(900);
  const entering = await read(page);
  ok(entering.flags.includes('vivo') && entering.layout === (w < 768 ? 'tall' : 'wide'), `${label}: cena ligada com a tela certa`, JSON.stringify([entering.flags, entering.layout]));
  if (shots) await page.screenshot({ path: `${out}/painel-${label}-0-entrando.png` });
  const states = [];
  for (const [p, name] of [[0.14, '1-visao'], [0.5, '2-graficos'], [0.8, '3-estacoes'], [0.95, '4-relatorios']]) {
    await glide(page, await at(page, p)); await page.waitForTimeout(1900);
    const s = await read(page);
    states.push(s);
    if (shots) await page.screenshot({ path: `${out}/painel-${label}-${name}.png` });
  }
  const [a, b, c, d] = states;
  ok(a.fase === '0' && Math.abs(a.page) < 0.02 && a.pinsVisible === 8 && a.flags.includes('aviso') && a.off < 0.02 && a.lid === 'none', `${label}: visão geral aberta, 8 pins e o aviso`, JSON.stringify({ f: a.fase, p: a.page, pins: a.pinsVisible, off: a.off, lid: a.lid, flags: a.flags }));
  ok(b.fase === '1' && Math.abs(b.page - 1) < 0.02 && b.flags.includes('barras'), `${label}: gráficos`, JSON.stringify([b.fase, b.page]));
  ok(c.fase === '2' && Math.abs(c.page - 2) < 0.02 && c.flags.includes('linhas') && !c.flags.includes('exportar'), `${label}: estações`, JSON.stringify([c.fase, c.page, c.flags]));
  ok(d.flags.includes('exportar') && d.item === '3', `${label}: relatórios destacados`, JSON.stringify([d.item, d.flags]));
  states.forEach((s, i) => {
    ok(Math.abs(s.stage.title) >= 0 && s.stage.title > -1 && s.stage.bottom > -1, `${label} tela ${i}: título e itens cabem na tela`, JSON.stringify(s.stage));
    ok(s.cards.length === 2 && s.cards.every((k) => k.f === s.fase && k.left >= 0 && k.right >= 0 && k.top > -1 && k.bottom > -1), `${label} tela ${i}: dois destaques da tela, inteiros`, JSON.stringify(s.cards));
    ok(s.overflow <= 0 && s.clipped === 0, `${label} tela ${i}: sem estouro de largura nem número cortado`, `${s.overflow} ${s.clipped}`);
  });
  ok(a.cards.some((k) => /2\.386,40/.test(k.text)) && a.cards.some((k) => /3\.531,87/.test(k.text)), `${label}: a contagem termina nos números`, JSON.stringify(a.cards.map((k) => k.text)));
  // subir: volta
  await glide(page, await at(page, 0.5)); await page.waitForTimeout(1500);
  await glide(page, await at(page, 0.1)); await page.waitForTimeout(1700);
  const back = await read(page);
  ok(back.fase === '0' && Math.abs(back.page) < 0.02 && !back.flags.includes('barras') && !back.flags.includes('linhas'), `${label}: volta ao subir`, JSON.stringify([back.fase, back.page, back.flags]));
  await glide(page, startY - h * 0.92, 700); await page.waitForTimeout(1200);
  const closed = await read(page);
  ok(closed.off > 0.9 && !closed.flags.includes('ligado'), `${label}: a tela apaga quando o aparelho fecha`, JSON.stringify([closed.off, closed.flags]));
  // tocar num item leva à tela
  await glide(page, await at(page, 0.1)); await page.waitForTimeout(1400);
  const item = page.locator('.pn-item').nth(2);
  await (touch ? item.tap() : item.click()); await page.waitForTimeout(2600);
  ok((await read(page)).fase === '2', `${label}: o item "Status" leva à lista`);
  // passar da seção
  await glide(page, await at(page, 1) + h, 700); await page.waitForTimeout(800);
  ok((await read(page)).overflow <= 0 && noise.length === 0, `${label}: sem erros de console ou rede`, noise.slice(0, 2).join(' | '));
  await ctx.close();
}

console.log('## links');
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const { ctx, page, noise } = await open('/', { viewport: { width: w, height: h }, hasTouch: w < 768, isMobile: w < 768 });
  await page.mouse.move(3, 300); await page.waitForTimeout(2500);
  const link = page.getByRole('link', { name: 'Veja o painel' });
  await link.scrollIntoViewIfNeeded(); await page.waitForTimeout(600);
  await (w < 768 ? link.tap() : link.click()); await page.waitForTimeout(3200);
  const s = await read(page);
  ok(Math.abs(s.stage.top - 72) < 24 && s.fase === '0' && s.off < 0.05 && s.pinsVisible === 8, `${w}: "Veja o painel" chega com a tela ligada`, JSON.stringify([s.stage.top, s.fase, s.off, s.pinsVisible]));
  const cta = await page.locator('#painel a.btn').first().getAttribute('href');
  ok(/\/contato\/\?(?=.*perfil=empreendimento)(?=.*interesse=eletrix-hub)/.test(cta), `${w}: o botão leva ao contato com o Hub escolhido`, cta);
  ok(noise.length === 0, `${w}: links sem erros`, noise[0]);
  await ctx.close();
  // de outra página, pelo menu
  const o = await open('/sobre/', { viewport: { width: w, height: h }, hasTouch: w < 768, isMobile: w < 768 });
  if (w < 768) {
    await o.page.locator('[data-menu-button]').tap(); await o.page.waitForTimeout(700);
    await o.page.locator('#menu-mobile').getByRole('button', { name: 'App', exact: true }).tap(); await o.page.waitForTimeout(400);
    await o.page.locator('#menu-mobile').getByRole('link', { name: 'Painel de gestão' }).tap();
  } else {
    await o.page.getByRole('button', { name: 'App', exact: true }).click(); await o.page.waitForTimeout(500);
    await o.page.locator('#menu-app').getByRole('link', { name: /Painel de gestão/ }).click();
  }
  await o.page.waitForURL(/#painel/); await o.page.waitForTimeout(3500);
  const m = await read(o.page);
  ok(Math.abs(m.stage.top - 72) < 24 && m.off < 0.05 && Boolean(m.layout), `${w}: pelo menu, de outra página, chega no painel aberto`, JSON.stringify([m.stage.top, m.off, m.layout]));
  ok(o.noise.length === 0, `${w}: menu sem erros`, o.noise[0]);
  await o.ctx.close();
  // endereço direto
  const d = await open('/#painel', { viewport: { width: w, height: h }, hasTouch: w < 768, isMobile: w < 768 });
  await d.page.waitForTimeout(2500);
  const direct = await read(d.page);
  ok(direct.off < 0.05 && direct.fase === '0' && Boolean(direct.layout), `${w}: endereço /#painel abre com a tela ligada`, JSON.stringify([direct.off, direct.layout]));
  await d.ctx.close();
}

console.log('## movimento reduzido, WebKit e tela baixa');
for (const [name, options, engine] of [
  ['reduzido 390', { ...devices['iPhone 13'], reducedMotion: 'reduce' }, safari],
  ['reduzido 1440', { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }, browser],
  ['deitado 844x390', { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }, browser],
]) {
  const { ctx, page, noise, requests } = await open('/', options, engine);
  const y = await page.evaluate(() => document.getElementById('painel').getBoundingClientRect().top + scrollY);
  await glide(page, y - 60);
  // as telas chegam sob demanda: espera por elas antes de ler
  await page.locator('#painel .pn-ui').waitFor({ timeout: 8000 }); await page.waitForTimeout(1500);
  const s = await read(page);
  const tall = await page.evaluate(() => document.querySelector('.pn-trilho').offsetHeight - document.querySelector('.pn-palco').offsetHeight);
  ok(!s.flags.includes('vivo') && tall <= 1 && s.fase === '0' && s.off === 0 && s.pinsVisible === 8 && s.cards.length === 2, `${name}: parada, completa, com os destaques`, JSON.stringify([s.flags, tall, s.off, s.pinsVisible, s.cards.length]));
  if (shots) await page.locator('#painel').screenshot({ path: `${out}/painel-${name.replace(/ /g, '-')}.png` });
  const item = page.locator('.pn-item').nth(1);
  await item.scrollIntoViewIfNeeded(); await item.click(); await page.waitForTimeout(900);
  const t = await read(page);
  ok(t.fase === '1' && Math.abs(t.page - 1) < 0.02, `${name}: o item troca a tela`, JSON.stringify([t.fase, t.page]));
  ok(s.overflow <= 0 && noise.length === 0, `${name}: sem estouro nem erros`, `${s.overflow} ${noise[0] ?? ''}`);
  await ctx.close();
}
for (const device of ['iPhone 13', 'iPhone SE']) {
  const { ctx, page, noise } = await open('/', { ...devices[device] }, safari);
  await page.touchscreen.tap(5, 300); await page.waitForTimeout(1200);
  const h = devices[device].viewport.height;
  await glide(page, await at(page, 0) - h * 1.4); await page.waitForTimeout(600);
  for (const [p, n] of [[0.14, 1], [0.5, 2], [0.8, 3]]) {
    await glide(page, await at(page, p)); await page.waitForTimeout(2200);
    // o WebKit de teste desenha por software: dá mais um tempo se a segunda ficha ainda estiver chegando
    await page.waitForFunction(() => [...document.querySelectorAll('.pn-ficha')].filter((n) => +getComputedStyle(n).opacity > 0.9).length === 2, null, { timeout: 5000 }).catch(() => {});
    const s = await read(page);
    ok(s.fase === String(n - 1) && s.stage.title > -1 && s.stage.bottom > -1 && s.cards.length === 2 && s.overflow <= 0 && s.clipped === 0 && s.cards.every((k) => k.left >= 0 && k.right >= 0), `WebKit ${device} tela ${n}`, JSON.stringify([s.fase, s.stage, s.cards.length]));
    if (shots) await page.screenshot({ path: `${out}/painel-webkit-${device.replace(/ /g, '')}-${n}.png` });
  }
  ok(noise.length === 0, `WebKit ${device}: sem erros`, noise[0]);
  await ctx.close();
}

console.log(`\n${passed} verificações passaram, ${failures.length} falharam`);
await browser.close();
await safari.close();
process.exit(failures.length ? 1 : 0);
