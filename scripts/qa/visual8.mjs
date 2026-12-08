// Comparação visual antes x depois (rodada 8: o desenho não pode mudar).
//   node scripts/qa/visual8.mjs capturar <pasta-do-build> <pasta-saida> [--paginas /,/sobre/] [--larguras 360,1440]
//   node scripts/qa/visual8.mjs comparar <pasta-antes> <pasta-depois> [relatorio.json]
// A captura usa movimento reduzido, consentimento já respondido e animações desligadas.
import { chromium } from 'playwright';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { serveSlow } from './serve-lento.mjs';

const [mode, a, b] = process.argv.slice(2);
const arg = (name, def) => { const i = process.argv.indexOf(`--${name}`); return i >= 0 ? process.argv[i + 1] : def; };
const slug = (p) => (p === '/' ? 'home' : p.replace(/^\/|\/$/g, '').replace(/\//g, '--'));

if (mode === 'capturar') {
  const sitemap = fs.readFileSync(path.join(a, 'sitemap.xml'), 'utf8');
  const pages = arg('paginas')?.split(',') ?? [...[...sitemap.matchAll(/<loc>https:\/\/[^/]+([^<]*)<\/loc>/g)].map((m) => m[1]), '/pagina-que-nao-existe/'];
  const widths = arg('larguras', '360,390,768,1440').split(',').map(Number);
  fs.mkdirSync(b, { recursive: true });
  const server = await serveSlow({ dir: a, latency: 0, rate: 0 });
  const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || 'msedge' });
  for (const w of widths) {
    const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 800 : 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    await ctx.addInitScript(() => { try { localStorage.setItem('eletrix-consentimento', JSON.stringify({ analytics: false, marketing: false, version: 1, date: new Date().toISOString() })); } catch {} });
    const page = await ctx.newPage();
    for (const p of pages) {
      await page.goto(server.url + p, { waitUntil: 'networkidle' }).catch(() => {});
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 50)); }
        // imagem preguiçosa fora da tela nunca termina o decode: força o carregamento e limita a espera
        for (const i of document.images) i.loading = 'eager';
        await Promise.race([new Promise((r) => setTimeout(r, 5000)), Promise.all([...document.images].map((i) => i.decode().catch(() => {})))]);
        scrollTo({ top: 0, behavior: 'instant' });
        await document.fonts.ready;
      });
      await page.waitForLoadState('networkidle').catch(() => {});
      await page.waitForTimeout(900);
      await page.screenshot({ path: path.join(b, `${slug(p)}-${w}.png`), fullPage: true, animations: 'disabled' });
    }
    console.log(`largura ${w}: ${pages.length} páginas`);
    await ctx.close();
  }
  await browser.close();
  server.close();
} else if (mode === 'comparar') {
  const out = process.argv[5];
  const diffDir = out ? path.join(path.dirname(out), 'diferencas') : null;
  const rows = [];
  for (const f of fs.readdirSync(a).filter((x) => x.endsWith('.png')).sort()) {
    const other = path.join(b, f);
    if (!fs.existsSync(other)) { rows.push({ file: f, status: 'sem par' }); continue; }
    const load = async (p) => sharp(p, { limitInputPixels: false }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const [x, y] = await Promise.all([load(path.join(a, f)), load(other)]);
    const width = x.info.width, h = Math.min(x.info.height, y.info.height), line = width * 3;
    let changed = 0, first = -1, last = -1;
    for (let r = 0; r < h; r++) {
      let n = 0;
      for (let i = r * line; i < (r + 1) * line; i += 3) {
        if (Math.abs(x.data[i] - y.data[i]) > 24 || Math.abs(x.data[i + 1] - y.data[i + 1]) > 24 || Math.abs(x.data[i + 2] - y.data[i + 2]) > 24) n++;
      }
      if (n) { changed += n; if (first < 0) first = r; last = r; }
    }
    const dh = y.info.height - x.info.height;
    const status = !changed && !dh ? 'igual' : 'diferente';
    rows.push({ file: f, status, changed, from: first, to: last, heightBefore: x.info.height, heightDelta: dh });
    if (status === 'diferente' && diffDir && first >= 0) {
      fs.mkdirSync(diffDir, { recursive: true });
      const top = Math.max(0, first - 60), size = Math.min(h - top, Math.min(1400, last - top + 120));
      const crop = (p) => sharp(p, { limitInputPixels: false }).extract({ left: 0, top, width, height: size }).toBuffer();
      const [ca, cb] = await Promise.all([crop(path.join(a, f)), crop(other)]);
      await sharp({ create: { width: width * 2 + 16, height: size, channels: 3, background: '#ff00aa' } })
        .composite([{ input: ca, left: 0, top: 0 }, { input: cb, left: width + 16, top: 0 }])
        .jpeg({ quality: 70 }).toFile(path.join(diffDir, f.replace('.png', '.jpg')));
    }
  }
  const diff = rows.filter((r) => r.status !== 'igual');
  for (const r of diff) console.log(`${r.file.padEnd(60)} ${r.status} px=${r.changed ?? ''} linhas ${r.from ?? ''}-${r.to ?? ''} altura ${r.heightDelta ?? ''}`);
  console.log(`${rows.length - diff.length} iguais, ${diff.length} diferentes`);
  if (out) fs.writeFileSync(out, JSON.stringify(rows, null, 1));
} else {
  console.error('uso: capturar <build> <saida> | comparar <antes> <depois> [relatorio.json]');
  process.exit(1);
}
