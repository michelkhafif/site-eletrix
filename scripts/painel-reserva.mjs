/**
 * Gera a imagem de reserva do painel de gestão (visão geral), mostrada só a quem está sem JavaScript, a partir
 * das telas que o próprio site desenha. Com o site servido localmente:
 *   node scripts/painel-reserva.mjs http://localhost:3001 && npm run images
 */
import { chromium } from 'playwright';
import fs from 'node:fs';

const base = (process.argv[2] || 'http://localhost:3001').replace(/\/$/, '');
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || 'msedge' });
const page = await browser.newPage({ viewport: { width: 1920, height: 1200 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
await page.goto(`${base}/`, { waitUntil: 'networkidle' });
const screen = page.locator('#painel .pn-tela');
await screen.scrollIntoViewIfNeeded();
await page.locator('#painel .pn-ui').waitFor();
await page.addStyleTag({ content: '.pn-fichas,.wa-float,.pn-reflexo,.to-top,.site-header{display:none!important}.pn-tela{border-radius:0!important}' });
await page.evaluate(() => document.querySelector('#painel .pn-tela').scrollIntoView({ block: 'center', behavior: 'instant' }));
await page.waitForTimeout(1200);
fs.mkdirSync('_materiais/rodada-7', { recursive: true });
await screen.screenshot({ path: '_materiais/rodada-7/painel-visao-geral_recriada.png' });
await browser.close();
console.log('painel-reserva: imagem salva; rode npm run images');
