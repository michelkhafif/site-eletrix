// B-7.1: consentimento com GA4 e Meta Pixel configurados. Precisa de um build de produção com IDs falsos:
//   NEXT_PUBLIC_SITE_ENV=production NEXT_PUBLIC_GA4_ID=G-TESTE00000 NEXT_PUBLIC_META_PIXEL_ID=000000000000000 npm run build
// Nada sai para a internet: todo pedido externo é interceptado. Uso: node scripts/qa/consentimento.mjs [base-url]
import { chromium } from 'playwright';

const base = (process.argv[2] || 'http://localhost:3001').replace(/\/$/, '');
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || 'msedge' });
let passed = 0, fails = 0;
const ok = (cond, label, extra = '') => { if (cond) passed++; else { fails++; console.log(`FALHA ${label} ${extra}`); } };

async function open() {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const external = [];
  await ctx.route((url) => !url.href.startsWith(base), (route) => { external.push(route.request().url()); route.fulfill({ status: 200, contentType: 'application/javascript', body: '' }); });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1800);
  return { ctx, page, external, errors };
}
const layer = (page) => page.evaluate(() => (window.dataLayer || []).map((a) => JSON.parse(JSON.stringify(Array.from(a)))));
const pixel = (page) => page.evaluate(() => (window.fbq?.queue || []).map((a) => JSON.parse(JSON.stringify(Array.from(a)))));
const google = (list) => list.filter((u) => /googletagmanager|google-analytics/.test(u));
const meta = (list) => list.filter((u) => /facebook/.test(u));
const click = (page, selector) => page.evaluate((s) => { const a = document.querySelector(s); a.addEventListener('click', (e) => e.preventDefault(), { once: true }); a.click(); }, selector);

{ // antes de escolher e depois de recusar: nada
  const { ctx, page, external, errors } = await open();
  ok(external.length === 0 && await page.evaluate(() => !window.gtag && !window.fbq), 'antes da escolha, nenhum pedido externo nem fila de eventos', external.join(' '));
  await page.getByRole('button', { name: 'Recusar' }).click();
  await click(page, 'a[href^="https://wa.me/"]');
  await page.waitForTimeout(500);
  await page.reload({ waitUntil: 'networkidle' }); await page.waitForTimeout(1500);
  ok(external.length === 0 && await page.evaluate(() => !window.gtag && !window.fbq), 'recusado: nada carrega, nem depois de recarregar', external.join(' '));
  ok(errors.length === 0, 'sem erros (recusar)', errors.join(' '));
  await ctx.close();
}
{ // só análise
  const { ctx, page, external, errors } = await open();
  await page.getByRole('button', { name: 'Personalizar' }).click();
  await page.getByRole('switch', { name: 'Análise e estatísticas' }).check();
  await page.getByRole('button', { name: 'Salvar escolhas' }).click();
  await page.waitForTimeout(800);
  ok(google(external).length === 1 && meta(external).length === 0, 'só análise: carrega o Google e não o Meta', external.join(' '));
  const l = await layer(page);
  const def = l.findIndex((a) => a[0] === 'consent' && a[1] === 'default'), cfg = l.findIndex((a) => a[0] === 'config');
  ok(def === 0 && Object.values(l[def][2]).every((v) => v === 'denied') && cfg > def, 'Consent Mode v2: tudo negado por padrão, antes da configuração', JSON.stringify(l.slice(0, 3)));
  const up = l.find((a) => a[0] === 'consent' && a[1] === 'update')[2];
  ok(up.analytics_storage === 'granted' && up.ad_storage === 'denied' && up.ad_user_data === 'denied' && up.ad_personalization === 'denied', 'só a análise é liberada', JSON.stringify(up));
  await click(page, 'a[href^="https://wa.me/5511965755730"]');
  await click(page, 'a[href^="tel:"]');
  await click(page, 'a[href*="coderbox"]');
  await page.waitForTimeout(300);
  const events = (await layer(page)).filter((a) => a[0] === 'event');
  ok(['clique_whatsapp', 'clique_telefone', 'clique_baixar_app'].every((n) => events.some((e) => e[1] === n)), 'eventos de WhatsApp, telefone e app', events.map((e) => e[1]).join());
  ok(!/@|55119\d{8}/.test(JSON.stringify(events.map((e) => e[2]))), 'eventos sem dados pessoais', JSON.stringify(events));
  // retirar o consentimento
  await page.evaluate(() => { document.cookie = '_ga=teste; path=/'; });
  await page.getByRole('contentinfo').getByRole('button', { name: 'Preferências de cookies' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Recusar' }).click();
  await page.waitForTimeout(500);
  const last = (await layer(page)).filter((a) => a[0] === 'consent').at(-1)[2];
  const count = (await layer(page)).filter((a) => a[0] === 'event').length;
  await click(page, 'a[href^="tel:"]');
  ok(last.analytics_storage === 'denied' && !(await page.evaluate(() => document.cookie.includes('_ga='))), 'retirado: sinais negados e cookie apagado', JSON.stringify(last));
  ok((await layer(page)).filter((a) => a[0] === 'event').length === count, 'retirado: nenhum evento novo');
  ok(errors.length === 0, 'sem erros (análise)', errors.join(' '));
  await ctx.close();
}
{ // aceitar tudo, com envio de formulário
  const { ctx, page, external, errors } = await open();
  await page.getByRole('button', { name: 'Aceitar todos' }).click();
  await page.waitForTimeout(800);
  ok(google(external).length === 1 && meta(external).length === 1, 'aceitar todos: carrega Google e Meta', external.join(' '));
  ok((await pixel(page)).some((a) => a[0] === 'init') && (await pixel(page)).some((a) => a[1] === 'PageView'), 'Pixel iniciado');
  await page.goto(base + '/contato/', { waitUntil: 'networkidle' }); await page.waitForTimeout(3200);
  await page.getByLabel('Seu nome').fill('Teste'); await page.getByLabel('Telefone ou WhatsApp').fill('11900000000'); await page.getByLabel('E-mail').fill('teste@exemplo.com');
  await page.getByLabel('Empresa ou empreendimento').fill('Teste'); await page.getByLabel('Endereço').fill('Rua Teste, 1'); await page.getByLabel('Tenho interesse em').selectOption({ index: 1 });
  await ctx.route('https://formsubmit.co/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{"success":"true"}' }));
  await page.locator('form button[type="submit"]').click(); await page.waitForTimeout(900);
  const events = (await layer(page)).filter((a) => a[0] === 'event');
  ok(events.some((e) => e[1] === 'envio_formulario') && (await pixel(page)).some((a) => a[1] === 'Lead'), 'envio do formulário medido no GA4 e como Lead no Meta', events.map((e) => e[1]).join());
  ok(!/teste@exemplo|11900000000|Rua Teste/.test(JSON.stringify([events, await pixel(page)])), 'nenhum dado digitado vai para a medição');
  ok(errors.length === 0, 'sem erros (aceitar)', errors.join(' '));
  await ctx.close();
}
await browser.close();
console.log(`${passed} verificações ok, ${fails} falha(s)`);
process.exit(fails ? 1 : 0);
