// Testes de ponta a ponta da rodada 4. Uso: node scripts/qa/rodada4.mjs [base-url]
// Precisa de um build servido (node scripts/qa/serve.mjs 3001). Não envia formulário nem abre destinos externos.
import { chromium } from 'playwright';
import fs from 'node:fs';

const base = (process.argv[2] || 'http://localhost:3001').replace(/\/$/, '');
const only = process.argv[3];
const pages = Object.keys(JSON.parse(fs.readFileSync('src/data/pages.json', 'utf8')));
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || 'msedge' });
let passed = 0;
const failures = [];
const ok = (c, msg) => { if (c) { passed++; console.log('ok   ', msg); } else { failures.push(msg); console.log('FALHA', msg); } };
const errors = [];
let current = '';

async function open(opts = {}) {
  const { w = 1440, h = 900, touch = false, reduced = false, js = true, dismissed = false } = opts;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, reducedMotion: reduced ? 'reduce' : 'no-preference', javaScriptEnabled: js });
  if (dismissed) await ctx.addInitScript(() => sessionStorage.setItem('eletrix-wa-balao', '1'));
  await ctx.route(/\/\/(wa\.me|[^/]*coderbox|[^/]*estadao\.com|[^/]*apple\.com|[^/]*google\.com|formsubmit)/, (r) => r.abort());
  const page = await ctx.newPage();
  page.on('console', (m) => m.type() === 'error' && !/ERR_FAILED/.test(m.text()) && errors.push(`${current} ${page.url()} ${m.text()}`));
  page.on('pageerror', (e) => errors.push(`${current} ${page.url()} ${e.message}`));
  page.on('response', (r) => r.status() >= 400 && errors.push(`${current} ${r.status()} ${r.url()}`));
  return { ctx, page };
}
const go = async (page, path = '/') => { await page.goto(base + path, { waitUntil: 'networkidle' }); await page.waitForTimeout(500); };
const section = async (name, fn) => {
  if (only && !name.toLowerCase().includes(only.toLowerCase())) return;
  current = name; console.log(`\n## ${name}`);
  try { await fn(); } catch (e) { ok(false, `${name}: erro no teste: ${e.message.split('\n')[0]}`); }
};

/** Espera a rolagem parar e devolve onde o alvo ficou em relação ao cabeçalho. */
async function landed(page, hash) {
  let last = -1, still = 0;
  await page.waitForTimeout(900);
  for (let i = 0; i < 40 && still < 3; i++) { const y = await page.evaluate(() => Math.round(scrollY)); still = y === last ? still + 1 : 0; last = y; await page.waitForTimeout(150); }
  return page.evaluate((hash) => {
    const el = document.getElementById(hash);
    if (!el) return null;
    const box = (hash === 'app' ? el.closest('section') : el).getBoundingClientRect();
    const title = hash === 'app' ? document.getElementById('app-t') : el.querySelector('h2,h3');
    const t = title.getBoundingClientRect();
    const header = document.querySelector('header').offsetHeight;
    return { top: Math.round(el.getBoundingClientRect().top), box: Math.round(box.top), header, titleTop: Math.round(t.top), visible: t.top >= header - 1 && t.top < innerHeight };
  }, hash);
}
const anchorOk = (r, hash) => r && r.visible && (hash === 'app' ? true : Math.abs(r.top - r.header) <= (hash === 'portfolio' ? 24 : 3));

const formState = (page) => page.evaluate(() => ({ perfil: document.querySelector('main form input[type=radio]:checked')?.value ?? null, interesse: document.querySelector('main form select')?.value ?? null }));

/* destino esperado de cada item (tabela do A-4) */
const table = {
  'Instalação em vaga privativa': '#vaga', Carregadores: '#vaga',
  'Laudo de demanda de energia': '#sindicos', 'Infraestrutura seca': '#sindicos', 'Controle de demanda': '#sindicos',
  'Eletrix Hub': '#eletrix-hub',
  'Eletrix Rent': { perfil: 'empreendimento', interesse: 'eletrix-rent' },
  'Troca de operador': { perfil: 'empreendimento', interesse: 'troca-operador' },
  'Adequação à IT-41': '#it-41',
};

async function checkArrival(page, expected, label) {
  if (typeof expected === 'string') {
    await page.waitForFunction((h) => location.pathname.endsWith('/') && location.hash === h, expected, { timeout: 6000 }).catch(() => {});
    const hash = expected.slice(1);
    const r = await landed(page, hash);
    ok(new URL(page.url()).hash === expected && anchorOk(r, hash), `${label} -> ${expected} (topo ${r?.top}px, cabeçalho ${r?.header}px)`);
  } else {
    await page.waitForURL('**/contato/**', { timeout: 6000 }).catch(() => {});
    await page.waitForTimeout(500);
    const s = await formState(page);
    ok(s.perfil === expected.perfil && s.interesse === expected.interesse, `${label} -> contato ${s.perfil}/${s.interesse}`);
  }
}

await section('Favicon e compartilhamento (A-1)', async () => {
  const { ctx, page } = await open();
  await go(page);
  const head = await page.evaluate(() => ({
    icons: [...document.querySelectorAll('link[rel~="icon"],link[rel="apple-touch-icon"],link[rel="manifest"]')].map((l) => l.href),
    meta: Object.fromEntries([...document.querySelectorAll('meta[property^="og:"],meta[name^="twitter:"]')].map((m) => [m.getAttribute('property') || m.name, m.content])),
  }));
  ok(head.icons.length >= 4 && !head.icons.some((i) => i.endsWith('.svg')), `links de ícone: ${head.icons.map((i) => i.split('/').pop()).join(', ')}`);
  for (const u of head.icons) ok((await page.request.get(u)).status() === 200, `${u.split('/').pop()} responde 200`);
  const ico = await (await page.request.get(`${base}/favicon.ico`)).body();
  const sizes = Array.from({ length: ico.readUInt16LE(4) }, (_, i) => ico.readUInt8(6 + 16 * i));
  ok(sizes.join() === '16,32,48', `favicon.ico com ${sizes.join('/')} px`);
  const manifest = await (await page.request.get(`${base}/site.webmanifest`)).json();
  for (const i of manifest.icons) ok((await page.request.get(`${base}/${i.src}`)).status() === 200, `manifest: ${i.src}`);
  const m = head.meta;
  ok(m['og:image']?.endsWith('/og/eletrix.png') && m['og:image:width'] === '1200' && m['og:image:height'] === '630' && m['twitter:card'] === 'summary_large_image' && m['og:title'] && m['og:description'], 'home: meta tags de compartilhamento');
  const png = await (await page.request.get(`${base}/og/eletrix.png`)).body();
  ok(png.readUInt32BE(16) === 1200 && png.readUInt32BE(20) === 630, `og/eletrix.png 1200x630, ${Math.round(png.length / 1024)} KB`);
  let missing = [];
  for (const p of pages) {
    const html = await (await page.request.get(base + p)).text();
    const img = html.match(/property="og:image" content="([^"]+)"/)?.[1];
    if (!img || (await page.request.get(base + new URL(img).pathname.replace(/^\/site-eletrix/, ''))).status() !== 200 || !html.includes('summary_large_image')) missing.push(p);
  }
  ok(!missing.length, `${pages.length} páginas com og:image existente ${missing.join(' ')}`);
  await ctx.close();
});

await section('Menu Soluções no computador (A-4)', async () => {
  for (const from of ['/', '/sobre/']) {
    for (const [name, expected] of Object.entries(table)) {
      const { ctx, page } = await open();
      await go(page, from);
      if (from === '/') await page.evaluate(() => scrollTo(0, 300));
      await page.getByRole('button', { name: 'Soluções', exact: true }).click();
      const links = page.locator('#mega-solucoes a', { has: page.locator(`text="${name}"`) });
      const n = await links.count();
      ok(n === (name === 'Adequação à IT-41' ? 2 : name === 'Eletrix Hub' ? 2 : 1), `${from} "${name}" aparece ${n}x no menu`);
      await links.first().click();
      await checkArrival(page, expected, `${from} menu "${name}"`);
      ok(await page.locator('#mega-solucoes').isHidden(), `${from} "${name}": menu fechou`);
      if (name === 'Adequação à IT-41') { await page.getByRole('button', { name: 'Soluções', exact: true }).click(); await links.nth(1).click(); await checkArrival(page, expected, `${from} menu "${name}" (coluna comércio)`); }
      if (name === 'Eletrix Hub') { await page.getByRole('button', { name: 'Soluções', exact: true }).click(); await links.nth(1).click(); await checkArrival(page, expected, `${from} card "Em destaque"`); }
      await ctx.close();
    }
  }
});

await section('Itens do cabeçalho: App, Estações, Portfólio (A-16)', async () => {
  for (const from of ['/', '/sobre/']) {
    for (const [name, hash] of [['App', 'app'], ['Estações', 'estacoes'], ['Portfólio', 'portfolio']]) {
      const { ctx, page } = await open();
      await go(page, from);
      await page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name, exact: true }).click();
      await checkArrival(page, `#${hash}`, `${from} "${name}"`);
      await page.waitForTimeout(300);
      const cur = await page.locator('nav[aria-label="Principal"] a[aria-current]').allInnerTexts();
      ok(cur.join() === name, `item aceso depois de "${name}": ${cur.join() || 'nenhum'}`);
      await ctx.close();
    }
  }
});

await section('Cabeçalho entre 1024 e 1920', async () => {
  for (const w of [1024, 1100, 1152, 1280, 1360, 1440, 1920]) {
    const { ctx, page } = await open({ w, h: 800 });
    await go(page);
    const r = await page.evaluate(() => {
      const items = [...document.querySelectorAll('header .container-x > a, header nav > *, header .container-x > div:last-of-type > *')].filter((e) => e.getClientRects().length).map((e) => ({ t: e.innerText.trim() || 'logo', b: e.getBoundingClientRect() }));
      const bad = [];
      items.forEach((a, i) => { if (a.b.height > 48) bad.push(`${a.t} quebrou`); const n = items[i + 1]; if (n && n.b.left < a.b.right - 0.5) bad.push(`${a.t} encosta em ${n.t}`); });
      const last = items.at(-1).b.right;
      return { bad, right: Math.round(last), n: items.length };
    });
    ok(!r.bad.length && r.right <= w - 20, `${w}: ${r.n} itens sem encostar, fim em ${r.right}px ${r.bad.join('; ')}`);
    await ctx.close();
  }
});

await section('Menu do celular em gaveta (A-5)', async () => {
  for (const [w, h] of [[360, 640], [390, 844], [768, 1024]]) {
    const { ctx, page } = await open({ w, h, touch: true });
    await go(page);
    const burger = page.getByRole('button', { name: 'Abrir menu' });
    const state = () => page.evaluate(() => {
      const d = document.querySelector('.drawer'), p = document.querySelector('.drawer-panel').getBoundingClientRect();
      return { open: d.dataset.open === 'true', vis: getComputedStyle(d).visibility, left: Math.round(p.left), width: Math.round(p.width), right: Math.round(p.right), overflow: document.body.style.overflow, focus: document.activeElement?.getAttribute('aria-label') };
    });
    ok((await state()).vis === 'hidden', `${w}: fechado e fora da árvore de acesso`);
    await burger.tap(); await page.waitForTimeout(800);
    const s = await state();
    const expected = w < 640 ? Math.round(w * 0.85) : Math.min(Math.round(w * 0.85), 432);
    ok(s.open && Math.abs(s.width - expected) <= 1 && s.right === w && s.overflow === 'hidden' && s.focus === 'Fechar menu', `${w}: abre com ${s.width}px (${(s.width / w * 100).toFixed(1)}%), fresta de ${s.left}px, fundo travado, foco no X`);
    const buttons = await page.evaluate(() => [...document.querySelectorAll('.drawer-panel nav > div:last-child a')].map((a) => ({ t: a.innerText.trim(), h: Math.round(a.getBoundingClientRect().height) })));
    ok(buttons.length === 3 && buttons.every((b) => b.h >= 44 && b.h <= 48), `${w}: botões ${buttons.map((b) => `${b.t} ${b.h}px`).join(', ')}`);
    // foco preso
    let inside = true;
    for (let i = 0; i < 14; i++) { await page.keyboard.press('Tab'); inside &&= await page.evaluate(() => !!document.activeElement.closest('.drawer-panel')); }
    ok(inside, `${w}: Tab não sai da gaveta`);
    await page.getByRole('button', { name: 'Fechar menu' }).tap(); await page.waitForTimeout(450);
    const x = await state();
    ok(!x.open && x.vis === 'hidden' && x.overflow === '' && x.focus === 'Abrir menu', `${w}: fecha no X, solta a rolagem e devolve o foco`);
    await burger.tap(); await page.waitForTimeout(700);
    await page.touchscreen.tap(Math.max(4, Math.round(s.left / 2)), Math.round(h / 2)); await page.waitForTimeout(450);
    ok(!(await state()).open, `${w}: fecha tocando na fresta`);
    await burger.tap(); await page.waitForTimeout(700); await page.keyboard.press('Escape'); await page.waitForTimeout(450);
    ok(!(await state()).open, `${w}: fecha com Esc`);
    // arrastar
    await burger.tap(); await page.waitForTimeout(700);
    const cdp = await ctx.newCDPSession(page);
    const y = Math.round(h * 0.55), from = s.left + 40;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: from, y }] });
    for (let i = 1; i <= 8; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from + i * 22, y }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(500);
    ok(!(await state()).open, `${w}: fecha arrastando para o lado`);
    await page.evaluate(() => scrollTo({ top: 600, behavior: 'instant' }));
    ok((await page.evaluate(() => scrollY)) > 500, `${w}: página rola depois de fechar`);
    ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${w}: sem rolagem lateral`);
    await ctx.close();
  }
});

await section('Destinos no menu do celular (A-4)', async () => {
  for (const from of ['/', '/contato/']) {
    for (const [name, expected] of Object.entries(table)) {
      const { ctx, page } = await open({ w: 390, h: 844, touch: true });
      await go(page, from);
      await page.getByRole('button', { name: 'Abrir menu' }).tap();
      await page.locator('.drawer-panel').getByRole('button', { name: 'Soluções' }).tap(); await page.waitForTimeout(300);
      const links = page.locator('.drawer-sub a', { hasText: name });
      for (let i = 0; i < await links.count(); i++) {
        if (i > 0) { await page.getByRole('button', { name: 'Abrir menu' }).tap(); await page.waitForTimeout(600); }
        await links.nth(i).tap();
        await checkArrival(page, expected, `${from} celular "${name}"${i ? ' (2)' : ''}`);
        ok(await page.evaluate(() => document.querySelector('.drawer').dataset.open === 'false' && !document.body.style.overflow), `${from} "${name}": gaveta fechou`);
      }
      await ctx.close();
    }
  }
  for (const [name, hash] of [['App', 'app'], ['Estações', 'estacoes'], ['Portfólio', 'portfolio']]) {
    const { ctx, page } = await open({ w: 390, h: 844, touch: true });
    await go(page, '/sobre/');
    await page.getByRole('button', { name: 'Abrir menu' }).tap(); await page.waitForTimeout(600);
    await page.locator('.drawer-panel').getByRole('link', { name, exact: true }).tap();
    await checkArrival(page, `#${hash}`, `/sobre/ celular "${name}"`);
    await ctx.close();
  }
});

await section('Qual é o seu caso? (A-11, A-12, A-21)', async () => {
  const { ctx, page } = await open();
  await go(page);
  const cards = await page.evaluate(() => [...document.querySelectorAll('#solucoes article')].map((a) => ({ t: a.querySelector('h3').innerText, items: [...a.querySelectorAll('li a')].map((l) => l.innerText.trim()), cta: a.querySelector(':scope > div:last-child > div:last-child a').innerText.trim(), img: a.querySelector('img').currentSrc || a.querySelector('img').src })));
  ok(cards[2].items.includes('Adequação à IT-41'), `card comércio: ${cards[2].items.join(', ')}`);
  ok(cards[0].cta === 'Quero um orçamento' && !(await page.getByText('Pedir visita técnica').count()), `card morador: "${cards[0].cta}"`);
  ok(cards[0].img.includes('caso-morador'), 'foto do card Morador');
  for (let c = 0; c < 3; c++) {
    for (let i = 0; i < cards[c].items.length; i++) {
      await go(page);
      const name = cards[c].items[i].replace(/\s+a partir de.*$/s, '');
      await page.locator('#solucoes article').nth(c).locator('li a').nth(i).click();
      await checkArrival(page, table[name], `home card ${c + 1} "${name}"`);
    }
  }
  const ctas = [{ perfil: 'morador', interesse: 'instalacao-vaga' }, { perfil: 'sindico', interesse: '' }, { perfil: 'empreendimento', interesse: '' }];
  for (let c = 0; c < 3; c++) { await go(page); await page.locator('#solucoes article').nth(c).locator(':scope > div:last-child > div:last-child a').click(); await checkArrival(page, ctas[c], `botão "${cards[c].cta}"`); }
  for (const [name, expected] of [['Agendar visita', { perfil: 'morador', interesse: 'instalacao-vaga' }], ['Pedir orçamento da adequação', { perfil: 'sindico', interesse: 'adequacao-it-41' }], ['Quero o Eletrix Hub', { perfil: 'empreendimento', interesse: 'eletrix-hub' }], ['Agendar avaliação do prédio', { perfil: 'sindico', interesse: '' }]]) {
    await go(page); const l = page.getByRole('link', { name, exact: true }).first(); await l.scrollIntoViewIfNeeded(); await page.waitForTimeout(900); await l.click(); await checkArrival(page, expected, `botão "${name}"`);
  }
  await go(page); await page.locator('.hero').getByRole('link', { name: 'Adequação à norma IT-41' }).click(); await checkArrival(page, '#it-41', 'hero: link da norma');
  await ctx.close();
});

await section('Rodapé a partir da home e de uma página interna (A-22)', async () => {
  const { ctx, page } = await open();
  for (const from of ['/', '/adequacao-it-41/']) {
    await go(page, from);
    const links = await page.evaluate(() => [...document.querySelectorAll('footer a[href^="/"]')].filter((a) => a.getClientRects().length).map((a) => a.getAttribute('href')));
    for (const href of [...new Set(links)]) {
      await go(page, from);
      await page.locator(`footer a[href="${href}"]`).filter({ visible: true }).first().click();
      if (href.endsWith('/suporte/')) { await page.waitForTimeout(400); ok(await page.evaluate(() => document.querySelector('#suporte-popup').open), `${from} rodapé ${href}: popup`); continue; }
      if (href.includes('#')) { await checkArrival(page, `#${href.split('#')[1]}`, `${from} rodapé ${href}`); continue; }
      const want = href.replace(/^\/site-eletrix/, '');
      await page.waitForFunction((p) => location.pathname.endsWith(p), want, { timeout: 6000 }).catch(() => {});
      await page.waitForTimeout(250);
      const r = await page.evaluate(() => ({ h1: document.querySelectorAll('main h1').length, y: scrollY }));
      ok(new URL(page.url()).pathname.endsWith(want) && r.h1 === 1, `${from} rodapé ${href}`);
    }
  }
  await ctx.close();
});

await section('Seções novas e Hub (A-2, A-3, A-13)', async () => {
  const { ctx, page } = await open();
  await go(page);
  const t = await page.evaluate(() => ({ vaga: document.querySelector('#vaga').innerText, it: document.querySelector('#it-41').innerText, caps: [...document.querySelectorAll('#it-41 figcaption > span:first-child')].map((e) => e.innerText), hub: [...document.querySelectorAll('#eletrix-hub ul li > span:last-child > span:first-child')].map((e) => e.innerText), icons: [...document.querySelectorAll('#eletrix-hub ul li > span:first-child')].map((e) => `${getComputedStyle(e).color}|${e.querySelector('svg').getAttribute('width')}`), order: [...document.querySelectorAll('main section[id]')].map((s) => s.id) }));
  ok(/R\$\s*2\.799/.test(t.vaga) && /WEG/.test(t.vaga) && /2 anos/.test(t.vaga) && /Visita técnica gratuita/.test(t.vaga) && /conta de luz/.test(t.vaga), 'vaga: preço, marcas, garantia, visita e conta de luz');
  ok(t.caps.join('|') === 'Carregador adequado|Quadro de alimentação sinalizado|Botão de emergência do pavimento|Botão de emergência individual por equipamento', `IT-41: ${t.caps.join(' / ')}`);
  ok(!/R\$/.test(t.it) && /alarme de incêndio/.test(t.it) && /AVCB/.test(t.it), 'IT-41: sem preço, com a nota do alarme e o AVCB');
  ok(t.hub.join('|') === 'Sem mensalidade|A qualquer momento|Com bônus ao local|SLA de 12 horas|Dados em painel|Recarga via app', `Hub: ${t.hub.join(' / ')}`);
  ok(new Set(t.icons).size === 1 && t.icons[0].startsWith('rgb(16, 183, 255)'), `ícones do Hub: ${t.icons[0]}`);
  console.log('      ordem:', t.order.join(' > '));
  await ctx.close();
});

await section('Faixa de parceiros (A-6, A-7)', async () => {
  for (const [path, w, h, touch] of [['/', 1440, 900, false], ['/', 390, 844, true], ['/', 1920, 1080, false], ['/parceiros/', 1440, 900, false], ['/parceiros/', 390, 844, true]]) {
    const { ctx, page } = await open({ w, h, touch });
    await go(page, path);
    const m = page.locator('.marquee').filter({ visible: true }).first();
    // a faixa nunca fica "parada" para o Playwright: a rolagem é feita direto
    await m.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(900);
    const r = await page.evaluate(() => { const l = [...document.querySelectorAll('.marquee')].filter((e) => e.getClientRects().length).map((e) => { const b = e.getBoundingClientRect(); const s = getComputedStyle(e); return { l: Math.round(b.left), r: Math.round(b.right), mask: s.maskImage }; }); return { l, over: document.documentElement.scrollWidth - innerWidth, h: Math.round(Math.max(...[...document.querySelectorAll('.marquee img')].map((i) => i.offsetHeight))) }; });
    ok(r.l.every((b) => b.l === 0 && b.r === w && b.mask === 'none') && r.over === 0, `${path} ${w}: de ponta a ponta, sem máscara, sem rolagem lateral (maior logo ${r.h}px)`);
    const pos = () => page.evaluate(() => [...document.querySelectorAll('.marquee-track')].filter((e) => e.getClientRects().length).map((e) => ({ x: new DOMMatrixReadOnly(getComputedStyle(e).transform).m41, s: getComputedStyle(e).animationPlayState })));
    const moved = async (label) => { const a = await pos(); await page.waitForTimeout(700); const b = await pos(); ok(a.every((v, i) => Math.abs(b[i].x - v.x) > 3 && b[i].s === 'running'), `${path} ${w}: continua andando ${label} (${a.map((v, i) => Math.round(b[i].x - v.x)).join('/')} px)`); };
    await moved('parada');
    const box = await m.boundingBox();
    if (touch) {
      await page.touchscreen.tap(w / 2, box.y + box.height / 2); await moved('após toque');
      const cdp = await ctx.newCDPSession(page);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: w / 2, y: box.y + box.height / 2 }] }); await moved('com o dedo pressionado'); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } else {
      await page.mouse.move(w / 2, box.y + box.height / 2); await moved('com o mouse em cima');
      await page.mouse.down(); await moved('com o botão pressionado'); await page.mouse.up(); await moved('após clique');
      await page.evaluate(() => { const e = [...document.querySelectorAll('.marquee')].find((x) => x.getClientRects().length); e.setAttribute('tabindex', '0'); e.focus(); }); await moved('com foco');
    }
    await ctx.close();
  }
});

await section('Balão do WhatsApp (A-8)', async () => {
  for (const [w, h, touch] of [[390, 844, true], [1440, 900, false]]) {
    const { ctx, page } = await open({ w, h, touch });
    const vis = () => page.evaluate(() => { const v = (s) => { const e = document.querySelector(s); if (!e) return false; const c = getComputedStyle(e), b = e.getBoundingClientRect(); return c.visibility === 'visible' && +c.opacity > 0.9 && b.width > 0 && b.right <= innerWidth && b.bottom <= innerHeight && b.left >= 0; }; return { bubble: v('.wa-bubble'), button: v('.wa-button') }; });
    await go(page); await page.waitForTimeout(12000);
    ok((await vis()).bubble && (await vis()).button, `${w}: balão e botão visíveis 12 s depois`);
    let always = true;
    const height = await page.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y <= height; y += h) { await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y); await page.waitForTimeout(80); const s = await vis(); always &&= s.bubble && s.button; }
    ok(always, `${w}: visíveis em toda a rolagem da home (até o rodapé)`);
    const covered = await page.evaluate(() => { scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }); const a = [...document.querySelectorAll('.wa-bubble,.wa-button')].map((e) => e.getBoundingClientRect()); return [...document.querySelectorAll('footer a, footer p, footer summary')].filter((e) => e.getClientRects().length && a.some((x) => { const b = e.getBoundingClientRect(); return x.left < b.right && x.right > b.left && x.top < b.bottom && x.bottom > b.top; })).map((e) => e.innerText.slice(0, 30)); });
    ok(!covered.length, `${w}: no fim da página nada do rodapé fica coberto ${covered.join(' | ')}`);
    let every = [];
    for (const p of pages) { await go(page, p); await page.waitForTimeout(100); const s = await vis(); if (!s.button || !(await page.locator('.wa-bubble').count())) every.push(p); }
    ok(!every.length, `${w}: presentes nas ${pages.length} páginas ${every.join(' ')}`);
    await go(page);
    await page.locator('.wa-button').evaluate((a) => { a.addEventListener('click', (e) => e.preventDefault()); a.click(); });
    ok((await page.locator('.wa-bubble').count()) === 1, `${w}: clicar no botão não fecha o balão`);
    await page.getByRole('button', { name: 'Fechar a mensagem' }).click(); await page.waitForTimeout(200);
    ok((await page.locator('.wa-bubble').count()) === 0 && (await vis()).button, `${w}: o X fecha só o balão`);
    await go(page, '/sobre/');
    ok((await page.locator('.wa-bubble').count()) === 0 && (await vis()).button, `${w}: continua fechado em outra página`);
    await ctx.close();
  }
});

await section('Hero: contagem ao aparecer (A-10)', async () => {
  const { ctx, page } = await open({ w: 390, h: 400, touch: true });
  await go(page); await page.waitForTimeout(2600);
  const read = () => page.evaluate(() => [...document.querySelectorAll('.hero dd [aria-hidden] > span:last-child')].map((e) => e.textContent));
  const before = await read();
  await page.evaluate(() => document.querySelector('.hero dl').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(2600);
  const after = await read();
  ok(before.join() === '+0,+0,+0,+0 mil' && after.join() === '+300,+22,+11,+6 mil', `fora da tela ${before.join(' ')} -> visíveis ${after.join(' ')}`);
  await ctx.close();
});

await section('Carrossel do app (A-14, A-15)', async () => {
  for (const [w, h, touch] of [[1440, 900, false], [390, 844, true]]) {
    const { ctx, page } = await open({ w, h, touch, dismissed: true });
    await go(page);
    const state = () => page.evaluate(() => { const s = [...document.querySelectorAll('.app-slide')]; return { front: s.findIndex((e) => e.dataset.place === 'front'), places: s.map((e) => e.dataset.place).join(','), imgs: document.querySelectorAll('.app-slide picture img').length, dot: [...document.querySelectorAll('.app-controls .dots button')].findIndex((b) => b.hasAttribute('aria-current')), live: document.querySelector('.app-controls + p')?.textContent }; });
    await page.waitForTimeout(3500);
    ok((await state()).front === 0, `${w}: fora da tela não anda e o mapa é o primeiro`);
    await page.evaluate(() => document.querySelector('.app-stage').scrollIntoView({ block: 'center', behavior: 'instant' }));
    await page.mouse.move(1, 1);
    const times = []; let prev = 0; const t0 = Date.now();
    while (times.length < 3 && Date.now() - t0 < 12000) { const f = (await state()).front; if (f !== prev) { times.push({ f, t: Date.now() }); prev = f; } await page.waitForTimeout(80); }
    const gaps = times.slice(1).map((v, i) => v.t - times[i].t);
    ok(times.map((v) => v.f).join() === '1,2,3' && gaps.every((g) => g > 2700 && g < 3500), `${w}: troca sozinho a cada 3 s (${gaps.join(', ')} ms)`);
    const s = await state();
    ok(s.imgs === 5 && s.places.split(',').filter((p) => p === 'front').length === 1 && s.places.includes('left') && s.places.includes('right'), `${w}: 5 telas, uma na frente e uma de cada lado`);
    await page.getByRole('button', { name: 'Pausar a troca automática de telas' }).click(); await page.mouse.move(1, 1);
    const p1 = await state(); await page.waitForTimeout(3500); const p2 = await state();
    ok(p1.front === p2.front, `${w}: botão pausar`);
    await page.getByRole('button', { name: 'Próxima tela' }).click(); const n = await state();
    await page.getByRole('button', { name: 'Tela anterior' }).click(); const b = await state();
    ok(n.front === (p2.front + 1) % 5 && b.front === p2.front && /de 5/.test(b.live), `${w}: setas (${p2.front} -> ${n.front} -> ${b.front}), anúncio "${b.live}"`);
    await page.getByRole('button', { name: /Mostrar Carteira/ }).click(); const d = await state();
    ok(d.front === 3 && d.dot === 3, `${w}: bolinha leva à Carteira`);
    const color = await page.evaluate(() => [...document.querySelectorAll('.app-controls .dots button')].map((x) => getComputedStyle(x, '::before').backgroundColor));
    await page.waitForTimeout(500);
    const color2 = await page.evaluate(() => [...document.querySelectorAll('.app-controls .dots button')].map((x) => getComputedStyle(x, '::before').backgroundColor));
    ok(color2[3] === 'rgb(16, 183, 255)' && color2[0] === 'rgb(148, 163, 184)', `${w}: bolinhas cinzas e a atual azul`);
    await page.locator('.app-stage').focus(); await page.keyboard.press('ArrowRight'); const k1 = await state(); await page.keyboard.press('ArrowLeft'); const k2 = await state();
    ok(k1.front === 4 && k2.front === 3, `${w}: setas do teclado`);
    await page.waitForTimeout(1100);
    const st = await page.locator('.app-stage').boundingBox(); const y = st.y + st.height * 0.55, cx = st.x + st.width / 2;
    if (touch) {
      const cdp = await ctx.newCDPSession(page);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: cx + 80, y }] });
      for (let i = 1; i <= 8; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: cx + 80 - i * 20, y }] });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } else { await page.mouse.move(cx + 80, y); await page.mouse.down(); await page.mouse.move(cx - 80, y, { steps: 8 }); await page.mouse.up(); }
    await page.waitForTimeout(300);
    ok((await state()).front === 4, `${w}: ${touch ? 'deslize' : 'arraste com o mouse'} avança`);
    await page.waitForTimeout(1100);
    const side = await page.evaluate(() => { const l = document.querySelector('.app-slide[data-place="left"]'); const r = l.getBoundingClientRect(); return { x: r.left + r.width * 0.12, y: r.top + r.height * 0.5, i: +l.dataset.index }; });
    if (touch) await page.touchscreen.tap(side.x, side.y); else await page.mouse.click(side.x, side.y);
    await page.waitForTimeout(300);
    ok((await state()).front === side.i, `${w}: tocar na tela lateral traz ela para a frente`);
    // retomar com o foco no botão
    await page.getByRole('button', { name: 'Retomar a troca automática de telas' }).click(); await page.mouse.move(1, 1);
    const r1 = await state(); await page.waitForTimeout(3600); ok((await state()).front !== r1.front, `${w}: retomar volta a andar`);
    await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); });
    const h1 = await state(); await page.waitForTimeout(3500); ok((await state()).front === h1.front, `${w}: pausa com a aba escondida`);
    ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${w}: sem rolagem lateral`);
    await ctx.close();
  }
  for (const [w, h] of [[1024, 768], [1280, 800], [1440, 900], [1920, 1080]]) {
    const { ctx, page } = await open({ w, h, dismissed: true });
    await go(page); await page.locator('#app-t').scrollIntoViewIfNeeded(); await page.waitForTimeout(1600);
    const g = await page.evaluate(() => { const f = document.querySelector('.app-slide[data-place="front"] .app-phone').getBoundingClientRect(); const btn = [...document.querySelectorAll('.app-text a')].find((a) => /Baixe o App/.test(a.innerText)).getBoundingClientRect(); const row = document.querySelector('.app-actions').getBoundingClientRect(); const oneLine = row.height <= 60; const sec = document.querySelector('.app-grid').closest('section').getBoundingClientRect(); const hubImg = document.querySelector('#eletrix-hub [data-reveal="media"]').getBoundingClientRect(); return { oneLine, phoneBottom: Math.round(f.bottom), rowBottom: Math.round(row.bottom), overlap: Math.round(sec.top - f.top), gap: Math.round(f.top - hubImg.bottom) }; });
    ok(g.oneLine && Math.abs(g.phoneBottom - g.rowBottom) <= 3 && g.overlap >= 20 && g.overlap <= 110 && g.gap >= 55, `${w}: base do iPhone ${g.phoneBottom} x linha do botão ${g.rowBottom}; avança ${g.overlap}px sobre o Hub; folga até a foto ${g.gap}px`);
    await ctx.close();
  }
});

await section('Carrossel de prédios (A-16)', async () => {
  for (const [w, h, touch] of [[1440, 900, false], [390, 844, true]]) {
    const { ctx, page } = await open({ w, h, touch, dismissed: true });
    await go(page);
    await page.evaluate(() => document.querySelector('.carousel').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.mouse.move(1, 1);
    const state = () => page.evaluate(() => { const box = document.querySelector('.carousel').getBoundingClientRect(); const lead = innerWidth < 768 ? 20 : Math.max(32, (box.width - 1240) / 2 + 32); const s = [...document.querySelectorAll('.carousel-slide')].map((e) => ({ e, d: Math.abs(e.getBoundingClientRect().left - lead) })).sort((a, b) => a.d - b.d)[0]; const dots = [...document.querySelectorAll(innerWidth < 768 ? '.carousel + div .dots-static i' : '.carousel + div .dots button')]; return { name: s.e.querySelector('h4').firstChild.textContent, off: Math.round(s.d), dot: dots.findIndex((x) => x.hasAttribute('aria-current') || x.hasAttribute('data-current')), n: dots.length, copy: +s.e.dataset.copy }; });
    await page.waitForTimeout(900);
    const seq = []; let prev = (await state()).dot; const t0 = Date.now();
    while (seq.length < 3 && Date.now() - t0 < 12000) { const s = await state(); if (s.dot !== prev) { seq.push(Date.now()); prev = s.dot; } await page.waitForTimeout(80); }
    ok(seq.length === 3 && seq.slice(1).every((t, i) => t - seq[i] > 2700 && t - seq[i] < 3500), `${w}: avança a cada 3 s (${seq.slice(1).map((t, i) => t - seq[i]).join(', ')} ms)`);
    const order = await page.evaluate(() => { const c = document.querySelector('.carousel').getBoundingClientRect(), d = document.querySelector('.carousel + div').getBoundingClientRect(); const kids = [...document.querySelector('.carousel + div').children].filter((e) => e.getClientRects().length).map((e) => e.tagName + (e.getAttribute('aria-label') ?? '')); return { below: d.top >= c.bottom, kids }; });
    ok(order.below && order.kids.length === 3 && order.kids[0].includes('anterior') && order.kids[1] === (touch ? 'SPAN' : 'UL') && order.kids[2].includes('Próximo'), `${w}: voltar, bolinhas e avançar embaixo das fotos`);
    await page.getByRole('button', { name: 'Pausar a passagem automática' }).click(); await page.mouse.move(1, 1); await page.waitForTimeout(900);
    const a = await state(); await page.waitForTimeout(3400); ok((await state()).dot === a.dot && a.n === 15 && a.off <= 2, `${w}: pausa pelo botão; 15 bolinhas; cartão alinhado à margem (${a.off}px)`);
    let good = true;
    for (let i = 0; i < 34; i++) { await page.getByRole('button', { name: 'Próximo prédio' }).click(); await page.waitForTimeout(i % 6 === 0 ? 800 : 60); }
    await page.waitForTimeout(900);
    const z = await state(); good = z.dot === (a.dot + 34) % 15 && z.off <= 2;
    ok(good, `${w}: 34 avanços rápidos, laço contínuo (posição ${z.dot + 1}, cartão ${z.name}, desvio ${z.off}px)`);
    for (let i = 0; i < 20; i++) { await page.getByRole('button', { name: 'Prédio anterior' }).click(); await page.waitForTimeout(i % 6 === 0 ? 800 : 60); }
    await page.waitForTimeout(900);
    const y2 = await state(); ok(y2.dot === (z.dot - 20 + 30) % 15 && y2.off <= 2, `${w}: 20 voltas rápidas (posição ${y2.dot + 1})`);
    if (touch) { // no celular as bolinhas só informam: vai até o 12º pelos botões
      for (let k = (11 - (await state()).dot + 15) % 15; k > 0; k--) { await page.getByRole('button', { name: 'Próximo prédio' }).click(); await page.waitForTimeout(80); }
    } else await page.locator('.carousel + div .dots button').nth(11).click();
    await page.waitForTimeout(900);
    const th = await state(); ok(th.dot === 11 && th.name === 'Thera Corporate' && th.off <= 2, `${w}: ${touch ? 'botões levam' : 'bolinha 12 leva'} ao Thera`);
    const src = await page.evaluate(() => [...document.querySelectorAll('.carousel-slide img')].find((i) => /Thera/.test(i.alt)).currentSrc);
    ok(src.includes('predio-thera'), `${w}: foto nova do Thera (${src.split('/').pop()})`);
    const car = await page.locator('.carousel').boundingBox(); const cy = car.y + car.height / 2;
    if (touch) {
      const cdp = await ctx.newCDPSession(page);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: w - 50, y: cy }] });
      for (let i = 1; i <= 8; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: w - 50 - i * 30, y: cy }] });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } else { await page.mouse.move(w * 0.7, cy); await page.mouse.down(); await page.mouse.move(w * 0.7 - 400, cy, { steps: 10 }); await page.mouse.up(); await page.mouse.move(1, 1); }
    await page.waitForTimeout(900);
    const dr = await state(); ok(dr.dot !== th.dot && dr.off <= 2, `${w}: ${touch ? 'deslize' : 'arraste'} (${th.dot + 1} -> ${dr.dot + 1})`);
    await page.locator('.carousel').focus(); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(800); const k = await state(); ok(k.dot === (dr.dot + 1) % 15, `${w}: teclado`);
    await page.getByRole('button', { name: 'Retomar a passagem automática' }).click(); await page.mouse.move(1, 1); const r = await state(); await page.waitForTimeout(3700); ok((await state()).dot !== r.dot, `${w}: retomar`);
    await page.evaluate(() => { document.activeElement.blur(); scrollTo({ top: 0, behavior: 'instant' }); }); await page.waitForTimeout(900); const o = await state(); await page.waitForTimeout(3500); ok((await state()).dot === o.dot, `${w}: pausa fora da tela`);
    await ctx.close();
  }
});

await section('Revelações, linha do processo e mapa (M)', async () => {
  for (const [w, h, touch] of [[1440, 900, false], [390, 844, true]]) {
    const { ctx, page } = await open({ w, h, touch, dismissed: true });
    await go(page);
    ok((await page.locator('.rv-wait').count()) > 5 && (await page.locator('#estacoes figure img').count()) === 0, `${w}: o que está abaixo espera a vez; o mapa ainda não foi criado`);
    const height = await page.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y <= height; y += h * 0.6) { await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y); await page.waitForTimeout(140); }
    await page.waitForTimeout(1800);
    const left = await page.evaluate(() => [...document.querySelectorAll('[data-reveal]')].filter((e) => e.classList.contains('rv-wait') || [...e.children].some((c) => getComputedStyle(c).opacity !== '1')).length);
    ok(left === 0, `${w}: depois de rolar tudo, nada fica escondido (${left})`);
    ok((await page.locator('#estacoes figure img').count()) === 1, `${w}: mapa criado ao aparecer`);
    // linha do processo
    await go(page, '/');
    const lit = () => page.evaluate(() => [...document.querySelectorAll('.journey > li')].filter((l) => l.hasAttribute('data-lit')).length);
    const at = async (ratio) => { await page.evaluate(([r]) => { const o = document.querySelector('.journey'); scrollTo({ top: o.getBoundingClientRect().top + scrollY - innerHeight * r, behavior: 'instant' }); }, [ratio]); await page.waitForTimeout(350); return lit(); };
    const seqLit = w >= 1024 ? [await at(0.98), await at(0.75), await at(0.5)] : [await at(0.9), await at(0.35), await at(-0.35)];
    ok(seqLit[0] === 0 && seqLit[1] > 0 && seqLit[1] <= 4 && seqLit[2] === 4, `${w}: etapas acendem com a rolagem (${seqLit.join(' -> ')})`);
    await ctx.close();
  }
});

await section('Movimento reduzido', async () => {
  const { ctx, page } = await open({ reduced: true });
  await go(page); await page.waitForTimeout(1500);
  const s = await page.evaluate(() => ({ wait: document.querySelectorAll('.rv-wait,.img-wait,[data-armed],[data-closed]').length, led: [...document.querySelectorAll('.led-seg')].filter((g) => g.style.display !== 'none').length, marquee: [...document.querySelectorAll('.marquee-track')].map((e) => getComputedStyle(e).animationName).join(), counter: [...document.querySelectorAll('.hero dd [aria-hidden] > span:last-child')].map((e) => e.textContent).join(' '), words: [...document.querySelectorAll('.hero-title, .hero-step')].filter((e) => getComputedStyle(e).animationName !== 'none').length, drift: getComputedStyle(document.querySelector('.hero-photo')).animationName, pause: document.querySelectorAll('[data-playpause]').length }));
  ok(s.wait === 0, 'nada escondido, armado ou recolhido');
  ok(s.led === 0, 'cobrinha apagada (como antes)');
  ok(/^none(,none)*$/.test(s.marquee), 'faixa de parceiros parada (como antes)');
  ok(s.counter === '+300 +22 +11 +6 mil', `números direto: ${s.counter}`);
  ok(s.words === 0 && s.drift === 'none', 'abertura do hero e profundidade desligadas');
  ok(s.pause === 0, 'sem botões de pausa (nada anda sozinho)');
  // cada um é observado já na tela (o de prédios só é posicionado quando se aproxima)
  const track = () => page.evaluate(() => document.querySelector('.carousel-track').style.transform);
  const front = () => page.evaluate(() => document.querySelector('.app-slide[data-place="front"]').dataset.index);
  await page.locator('.carousel').scrollIntoViewIfNeeded(); await page.waitForTimeout(1200); const t1 = await track(); await page.waitForTimeout(6500); const t2 = await track();
  await page.locator('.app-stage').scrollIntoViewIfNeeded(); await page.waitForTimeout(800); const f1 = await front(); await page.waitForTimeout(6500); const f2 = await front();
  ok(t1 === t2 && f1 === '0' && f2 === '0', `carrosséis não andam sozinhos em 6,5 s (prédios ${t1 === t2 ? 'parados' : 'mudaram'}, app na tela ${+f2 + 1})`);
  await page.getByRole('button', { name: 'Próxima tela' }).click();
  const fade = await page.evaluate(() => { const f = document.querySelector('.app-slide[data-place="front"]'); return [f.dataset.index, getComputedStyle(f).animationName, getComputedStyle(f).animationDuration, parseFloat(getComputedStyle(f).transitionDuration)]; });
  ok(fade[0] === '1' && fade[1] === 'app-fade' && fade[2] === '0.3s' && fade[3] < 0.01, `troca manual com dissolver (${fade[2]}), sem deslocamento`);
  await page.locator('#estacoes figure').scrollIntoViewIfNeeded(); await page.waitForTimeout(900);
  ok((await page.evaluate(() => document.querySelector('#estacoes figure img').currentSrc)).includes('parado'), 'mapa na versão parada');
  await go(page, '/parceiros/'); ok(await page.locator('.partner-grid').isVisible() && !(await page.locator('.partner-rows').isVisible()), '/parceiros/ em grade parada');
  await ctx.close();
});

await section('Sem JavaScript o conteúdo aparece', async () => {
  const { ctx, page } = await open({ js: false });
  await page.goto(base + '/', { waitUntil: 'load' });
  const s = await page.evaluate(() => ({ hidden: [...document.querySelectorAll('main h2, main [data-reveal] > *')].filter((e) => { const c = getComputedStyle(e); return c.opacity === '0' || c.visibility === 'hidden'; }).length, map: [...document.querySelectorAll('#estacoes figure img')].length, caps: document.querySelectorAll('#it-41 figcaption').length, phone: !!document.querySelector('.app-slide[data-place="front"] img') }));
  ok(s.hidden === 0 && s.map === 1 && s.caps === 4 && s.phone, `nada escondido; mapa parado, IT-41 e primeira tela do app presentes (${JSON.stringify(s)})`);
  await ctx.close();
});

await section('Página Sobre e imprensa (A-18, A-19)', async () => {
  const { ctx, page } = await open();
  await go(page, '/sobre/');
  const s = await page.evaluate(() => ({ logos: [...document.querySelectorAll('main img')].filter((i) => i.src.includes('/logos/')).length, btn: [...document.querySelectorAll('main a')].find((a) => /Ver parceiros/.test(a.innerText))?.getAttribute('href'), hero: document.querySelector('main img').src, ceo: [...document.querySelectorAll('img')].filter((i) => /michel|ceo/i.test(i.src + i.alt)).length }));
  ok(s.logos === 0 && s.btn?.endsWith('/parceiros/') && s.hero.includes('sobre-garagem') && s.ceo === 0, 'Sobre: sem logos, botão "Ver parceiros", garagem na abertura, sem rosto');
  for (const p of ['/', '/imprensa/']) { await go(page, p); const i = page.locator('img[src*="estadao-predios"]'); await i.scrollIntoViewIfNeeded(); await page.waitForTimeout(900); ok(await i.evaluate((e) => e.complete && e.naturalWidth > 0), `${p}: imagem nova do Estadão carregada`); }
  await ctx.close();
});

await section('Teclado na home', async () => {
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const { ctx, page } = await open({ w, h });
    await go(page);
    const bad = []; let n = 0; const seen = new Set();
    for (let i = 0; i < 200; i++) {
      await page.keyboard.press('Tab');
      await page.waitForTimeout(25);
      let r = await page.evaluate(() => {
        const e = document.activeElement;
        if (!e || e === document.body) return null;
        const b = e.getBoundingClientRect(), c = getComputedStyle(e);
        const key = (e.getAttribute('aria-label') || e.innerText || e.getAttribute('href') || e.tagName).trim().slice(0, 40) + Math.round(b.top + scrollY);
        return { key, outline: c.outlineStyle !== 'none' || c.boxShadow !== 'none', y: b.top, bottom: b.bottom, inHeader: !!e.closest('header'), vis: c.visibility === 'visible' && b.width > 0, float: !!e.closest('.wa-float') };
      });
      if (!r) break;
      if (seen.has(r.key)) { if (r.inHeader) break; continue; }
      seen.add(r.key); n++;
      if (r.y > h - 1 || r.bottom < 1 || (!r.inHeader && r.bottom <= 72)) { await page.waitForTimeout(900); r = { ...r, ...(await page.evaluate(() => { const b = document.activeElement.getBoundingClientRect(); return { y: b.top, bottom: b.bottom }; })) }; }
      if (!r.vis || !r.outline || r.y > h - 1 || r.bottom < 1 || (!r.inHeader && r.bottom <= 72)) bad.push(`${r.key} (${Math.round(r.y)}, contorno ${r.outline})`);
    }
    ok(n > 60 && !bad.length, `${w}: ${n} paradas de Tab, todas visíveis e com contorno ${bad.slice(0, 6).join(' | ')}`);
    await ctx.close();
  }
});

await section('Todas as páginas em cinco larguras', async () => {
  const { ctx, page } = await open({ dismissed: true });
  const bad = [];
  for (const w of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width: w, height: 900 });
    for (const p of pages) {
      await page.goto(base + p, { waitUntil: 'load' });
      const r = await page.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, h1: document.querySelectorAll('h1').length }));
      if (r.over > 0 || r.h1 !== 1) bad.push(`${w} ${p} rolagem ${r.over} h1 ${r.h1}`);
    }
  }
  ok(!bad.length, `${pages.length} páginas x 5 larguras: sem rolagem lateral e um H1 ${bad.join('; ')}`);
  await ctx.close();
});

await browser.close();
console.log(`\n${passed} verificações ok, ${failures.length} falha(s)`);
for (const f of failures) console.log(' -', f);
const real = errors.filter((e) => !/Sem JavaScript/.test(e));
console.log(real.length ? `Erros de console/rede (${real.length}):\n ${[...new Set(real)].slice(0, 20).join('\n ')}` : 'Console e rede sem erros');
process.exit(failures.length || real.length ? 1 : 0);
