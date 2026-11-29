// B-2: topo do iPhone no WebKit (emulação). Confere theme-color, cor de html/body, a tira opaca do topo que o
// Safari usa para pintar a área do relógio e captura o topo no hero e sobre uma seção clara.
// A cor real das barras do Safari só aparece em um iPhone. Uso: node scripts/qa/topo-webkit.mjs [base-url] [pasta]
import { webkit, devices } from 'playwright';
import fs from 'node:fs';

const base = (process.argv[2] || 'http://localhost:3001').replace(/\/$/, '');
const out = process.argv[3] || 'qa/rodada-5';
fs.mkdirSync(out, { recursive: true });
let fails = 0;
const ok = (cond, label, extra = '') => { console.log(`${cond ? 'ok  ' : 'FALHA'} ${label} ${extra}`); if (!cond) fails++; };

const browser = await webkit.launch();
for (const name of ['iPhone SE (3rd gen)', 'iPhone 15', 'iPhone 15 Pro Max']) {
  const ctx = await browser.newContext({ ...devices[name] });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  for (const [path, label] of [['/', 'home'], ['/contato/', 'contato'], ['/politica-de-privacidade/', 'privacidade']]) {
    await page.goto(base + path, { waitUntil: 'networkidle' });
    await page.waitForTimeout(900);
    for (const y of path === '/' ? [0, 760, 1500] : [0, 500]) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y);
      await page.waitForTimeout(500);
      const s = await page.evaluate(() => {
        const strip = document.querySelector('.safe-top');
        const r = strip.getBoundingClientRect();
        const hit = document.elementFromPoint(innerWidth / 2, 4);
        return {
          theme: [...document.querySelectorAll('meta[name="theme-color"]')].map((m) => m.content).join(),
          viewport: document.querySelector('meta[name="viewport"]').content,
          html: getComputedStyle(document.documentElement).backgroundColor,
          body: getComputedStyle(document.body).backgroundColor,
          strip: [getComputedStyle(strip).position, getComputedStyle(strip).backgroundColor, Math.round(r.top), Math.round(r.height), Math.round(r.width), innerWidth],
          hit: hit === strip,
        };
      });
      if (y === 0) {
        ok(s.theme.toLowerCase() === '#050b14', `${name} ${label}: theme-color`, s.theme);
        ok(/viewport-fit=cover/.test(s.viewport), `${name} ${label}: viewport-fit=cover`);
        ok(s.html === 'rgb(5, 11, 20)' && s.body === 'rgb(5, 11, 20)', `${name} ${label}: fundo de html e body escuro`, `${s.html} ${s.body}`);
      }
      const [pos, color, top, height, width, vw] = s.strip;
      ok(pos === 'fixed' && color === 'rgb(5, 11, 20)' && top === 0 && height >= 12 && width === vw && s.hit, `${name} ${label} rolagem ${y}: tira opaca no topo`, JSON.stringify(s.strip));
      await page.screenshot({ path: `${out}/topo-webkit-${name.replace(/[^a-z0-9]+/gi, '')}-${label}-${y}.png`, clip: { x: 0, y: 0, width: page.viewportSize().width, height: 150 } });
    }
  }
  ok(errors.length === 0, `${name}: sem erros de página`, errors.slice(0, 3).join(' | '));
  await ctx.close();
}
await browser.close();
console.log(fails ? `${fails} falha(s)` : 'tudo ok');
