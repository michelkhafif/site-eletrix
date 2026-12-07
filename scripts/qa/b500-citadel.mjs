// Confere os cartões "B500" e "Citadel" do carrossel (nome, foto e texto alternativo) e salva as capturas.
// Uso: node scripts/qa/b500-citadel.mjs [base-url] [sufixo-das-capturas]
import { chromium } from 'playwright';
import fs from 'node:fs';

const base = (process.argv[2] || 'http://localhost:3001').replace(/\/$/, '');
const suffix = process.argv[3] ? `-${process.argv[3]}` : '';
const out = 'qa/correcao-b500-citadel';
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || 'msedge' });
const cards = [
  ['B500', 'b500', 'q-predio-b500-', 'Torre do B500 com faixa vermelha na fachada, em São Paulo'],
  ['Citadel', 'citadel', 'q-predio-citadel-', 'Fachada espelhada do edifício Citadel ao anoitecer, em São Paulo'],
];
let failures = 0;

for (const [width, height] of [[390, 844], [1440, 900]]) {
  const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
  // sem o aviso de cookies por cima da captura
  const page = await ctx.newPage();
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /Aceitar|Recusar|Entendi/ }).first().click({ timeout: 3000 }).catch(() => {});
  await page.locator('#portfolio').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  for (const [name, file, prefix, alt] of cards) {
    // avança até o cartão chegar ao centro
    let card;
    for (let step = 0; step < 20; step++) {
      card = await page.evaluate(() => {
        const slide = document.querySelector('.carousel-slide[data-current]');
        const img = slide.querySelector('img');
        return { title: slide.querySelector('h4')?.firstChild?.textContent, alt: img?.alt, src: img?.currentSrc, loaded: !!img?.complete && img.naturalWidth > 0 };
      });
      if (card.title === name) break;
      await page.getByRole('button', { name: 'Próximo prédio' }).dispatchEvent('click');
      await page.waitForTimeout(900);
    }
    await page.waitForTimeout(1500);
    const src = await page.evaluate(() => document.querySelector('.carousel-slide[data-current] img').currentSrc);
    const good = card.title === name && card.alt === alt && src.includes(`/images/${prefix}`);
    if (!good) failures++;
    console.log(good ? 'ok  ' : 'FALHA', width, name, JSON.stringify({ ...card, src }));
    await page.evaluate(() => document.querySelector('.carousel').scrollIntoView({ block: 'center', behavior: 'instant' }));
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${out}/${file}-${width}${suffix}.png` });
  }
  await ctx.close();
}
await browser.close();
console.log(failures ? `${failures} falha(s)` : 'cartões ok');
process.exit(failures ? 1 : 0);
