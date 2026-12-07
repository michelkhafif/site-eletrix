/**
 * Otimiza as imagens de _materiais/ para public/ (AVIF + WebP + JPG, várias larguras),
 * prepara os logos (SVG recortado / PNG → WebP) e gera manifestos com dimensões.
 *
 * Uso: npm run images
 * Só entra no repositório o que sai daqui. _materiais/ nunca é commitado.
 */
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC = path.join(ROOT, '_materiais');
const OUT_IMG = path.join(ROOT, 'public', 'images');
const OUT_LOGO = path.join(ROOT, 'public', 'logos');
const OUT_BRAND = path.join(ROOT, 'public', 'brand');
const DATA = path.join(ROOT, 'src', 'data');

for (const d of [OUT_IMG, OUT_LOGO, OUT_BRAND, DATA]) fs.mkdirSync(d, { recursive: true });

// nome limpo -> arquivo de origem
const P = '01_Fotos_Predios/';
const E = '02_Fotos_Eletrix/';
const R3 = 'rodada-3/';
const C = R3 + '01_Fotos_Predios_Carrossel/';
const R4 = 'rodada-4/';
const R6 = 'rodada-6/';
const R7 = 'rodada-7/';
const images = {
  'aqwa-por-do-sol': P + '01_Aqwa-Corporate_RJ_por-do-sol.jpg',
  'aqwa-noite': P + '02_Aqwa-Corporate_RJ_noite.jpg',
  'thera-praca': P + '03_Thera-Corporate_SP_praca.jpg',
  'thera-entrada': P + '04_Thera-Corporate_SP_entrada.jpg',
  'river-one-fim-de-tarde': P + '05_River-One_SP_fim-de-tarde.jpg',
  'river-one-fachada': P + '06_River-One_SP_fachada-rio.jpg',
  'pinheiros-one-aerea': P + '07_Pinheiros-One_SP_aerea.jpg',
  'pinheiros-one-fachada': P + '08_Pinheiros-One_SP_fachada.jpg',
  'arquipeo-aerea': P + '09_Arquipeo_SP_aerea.jpg',
  'arquipeo-jardim': P + '10_Arquipeo_SP_jardim-interno.jpg',
  'faria-lima-financial-center': P + '13_Faria-Lima-Financial-Center_SP.jpg',
  'totvs-seneca': P + '15_TOTVS-Seneca_SP.jpg',
  biosquare: P + '16_Biosquare_SP_render.jpg',
  'jk-360': P + '18_JK-360_SP.jpg',
  'botafogo-trade-center': P + '19_Botafogo-Trade-Center_RJ.jpg',
  'eco-sapucai': P + '20_ECO-Sapucai_RJ_render.jpg',
  'bresco-viracopos': P + '21_Bresco-Viracopos_Campinas.jpg',
  'maringa-park': P + '22_Shopping-Maringa-Park_PR.jpg',
  'totem-orelhao': E + 'eletrix_carregador_totem_orelhao.jpg',
  'case-1': E + 'eletrix_case_1.jpg',
  'case-2': E + 'eletrix_case_2.jpg',
  'case-3': E + 'eletrix_case_3.jpg',
  'case-4': E + 'eletrix_case_4.jpg',
  'case-5': E + 'eletrix_case_5.jpg',
  'case-6': E + 'eletrix_case_6.jpg',
  'case-7': E + 'eletrix_case_7.jpg',
  'case-8': E + 'eletrix_case_8.jpg',
  'hub-garagem': E + 'eletrix_hub_garagem.jpg',
  'hub-recarga': E + 'eletrix_hub_recarga.jpg',
  'estadao-orelhao': E + 'imprensa_estadao_1.jpg',
  // coluna do Estadão sem o retrato: o bloco do nome e do título ocupa o lugar dele
  'estadao-predios': { file: E + 'imprensa_estadao_2_sem-rosto.jpg', removePortrait: true },
  // carrossel "Onde a Eletrix opera" (fotos de nov/2026)
  'predio-plaza-centenario': C + '01_Plaza-Centenario_SP.jpg',
  'predio-quantum': C + '02_Quantum_SP_render-noite.jpg',
  'predio-b500': C + '03_B500_SP_fachada-faixa-vermelha.png',
  'predio-citadel': C + '03_Citadel_SP_fachada-noite.jpg',
  'predio-cea': C + '04_Centro-Empresarial-do-Aco_SP_aerea-NOVA.jpg',
  'predio-aqwa': C + '05_AQWA-Corporate_RJ.jpg',
  'predio-cbop': C + '06_CBOP_Castelo-Branco-Office-Park_Barueri_render.jpg',
  // foto nova (rodada 6), com só 300 x 240 px: ampliada uma única vez, no máximo ao dobro, com um filtro melhor que
  // o do navegador e um leve realce de nitidez. Trocar por um original grande (ver REDESIGN-PENDENCIAS.md)
  'predio-pinheiros-corporate': { file: R6 + '04_predio_pinheiros-corporate_NOVA.png', enlarge: 2 },
  'predio-jk-square': C + '08_JK-Square_SP_aerea.jpg',
  'predio-river-one': C + '09_River-One_SP.jpg',
  'predio-spazio-faria-lima': R6 + '05_predio_spazio-faria-lima_NOVA.png',
  'predio-bfl1355': C + '11_BFL1355_SP.jpg',
  'predio-thera': { file: R4 + '13_thera-corporate_foto-nova.png', crop: { left: 66, top: 0, width: 1417, height: 1417 } },
  // abertura da página Sobre: a garagem com as cinco estações, um pouco mais clara
  'sobre-garagem': { file: E + 'eletrix_hub_garagem.jpg', crop: { left: 0, top: 50, width: 1280, height: 700 }, tone: { brightness: 1.14, saturation: 1.04 } },
  // vaga privativa e adequação à IT-41 (fotos de nov/2026)
  vaga: { file: R4 + '02_vaga-privativa_carregador-preto-com-placas.png', crop: { left: 23, top: 0, width: 1099, height: 1374 } },
  'it41-carregador': { file: R4 + '03_it41_1-carregador-adequado.png', crop: { left: 40, top: 0, width: 1024, height: 1366 } },
  'it41-quadro': { file: R4 + '04_it41_2-quadro-de-alimentacao-sinalizado.png', crop: { left: 0, top: 200, width: 720, height: 960 } },
  'it41-pavimento': R4 + '05_it41_3-botao-emergencia-pavimento.png',
  'it41-individual': R4 + '06_it41_4-botao-emergencia-individual.png',
  // telas do app: a mesma barra de status limpa em todas; "soft" gera a versão desfocada dos celulares de trás
  'app-mapa': { file: R4 + '08_app_1-mapa_PRINCIPAL.png', statusBar: true, soft: true },
  'app-recarga': { file: R4 + '09_app_2-acompanhamento-da-recarga.png', statusBar: true, soft: true },
  'app-estacoes': { file: R4 + '10_app_3-lista-de-estacoes.png', statusBar: true, soft: true },
  'app-carteira': { file: R4 + '11_app_4-carteira.png', statusBar: true, soft: true },
  'app-perfil': { file: R4 + '12_app_5-perfil.png', statusBar: true, soft: true },
  // tela de bloqueio com a recarga em andamento (rodada 6): a barra de status é limpa sem tocar no papel de parede
  'app-bloqueio': { file: R6 + '02_app_6-tela-bloqueio-carregando.png', lockBar: true, soft: true },
  // "Qual é o seu caso?": três fotos reais, mesmo formato 4:3, enquadradas no carregador
  'caso-morador': { file: R4 + '07_qual-o-seu-caso_morador.png', crop: { left: 188, top: 60, width: 1260, height: 945 } },
  // a parede é espelhada alguns pixels à esquerda, para a primeira placa não encostar na borda do cartão
  'caso-sindico': { file: R6 + '03_qual-o-seu-caso_sindico-gestor_NOVA.png', padLeft: 56, crop: { left: 0, top: 0, width: 1448, height: 1086 } },
  // celular (foto mais baixa): a foto inteira, para a caixa e o carregador não serem cortados; o objeto escuro da
  // borda esquerda é coberto com um espelho da própria parede
  'caso-morador-estreito': { file: R4 + '07_qual-o-seu-caso_morador.png', mirrorLeft: 76 },
  // painel de gestão: a visão geral recriada pelo site (scripts/painel-reserva.mjs), para quem está sem JavaScript
  'painel-visao-geral': R7 + 'painel-visao-geral_recriada.png',
  'caso-negocio': { file: E + 'eletrix_hub_garagem.jpg', crop: { left: 55, top: 0, width: 1022, height: 767 }, tone: { brightness: 1.14, saturation: 1.02 } },
};

/**
 * Cartões quadrados do carrossel de prédios: o recorte já sai pronto (mesmo enquadramento do antigo
 * object-position), sem pixels baixados para depois serem cortados no navegador.
 */
const squares = {
  'predio-plaza-centenario': [0.38, 0.2], 'predio-quantum': [0.55, 0.5], 'predio-b500': [0.5, 0.5], 'predio-citadel': [0.5, 0.25], 'predio-cea': [0.5, 0.55], 'predio-aqwa': [0.45, 0.5],
  'predio-cbop': [0.5, 0.4], 'predio-pinheiros-corporate': [0.15, 0.5], 'predio-jk-square': [0.5, 0.4], 'predio-river-one': [0.45, 0.45],
  'predio-spazio-faria-lima': [0.5, 0.1], 'predio-bfl1355': [0.5, 0.2], 'predio-thera': [0.5, 0.5], 'pinheiros-one-aerea': [0.5, 0.3], 'arquipeo-aerea': [0.5, 0.5],
  'faria-lima-financial-center': [0.5, 0.3],
};
for (const [name, square] of Object.entries(squares)) {
  const source = typeof images[name] === 'string' ? { file: images[name] } : images[name];
  images[`q-${name}`] = { ...source, square };
}

const WIDTHS = [480, 800, 1280];
const HERO = ['aqwa-por-do-sol', 'thera-praca', 'river-one-fim-de-tarde', 'pinheiros-one-aerea'];
const manifest = {};

async function processImage(name, entry) {
  // a entrada é um caminho ou { file, crop, tone }: recorte e ajuste de luz aplicados antes de redimensionar
  const { file: rel, crop, tone, statusBar, lockBar, padLeft, mirrorLeft, soft, removePortrait, square, enlarge } = typeof entry === 'string' ? { file: entry } : entry;
  let file = path.join(SRC, rel);
  if (removePortrait) file = await withoutPortrait(file);
  if (lockBar) file = await cleanLockBar(file);
  if (padLeft) file = await sharp(file).extend({ left: padLeft, extendWith: 'mirror' }).png().toBuffer();
  if (crop || tone || statusBar) {
    let img = sharp(file).rotate();
    if (crop) img = img.extract(crop);
    if (tone) img = img.modulate(tone);
    if (statusBar) img = img.composite([{ input: await cleanStatusBar(file), top: 0, left: 0 }]);
    file = await img.png().toBuffer();
  }
  if (square) {
    const buffer = await sharp(file).rotate().png().toBuffer();
    const { width, height } = await sharp(buffer).metadata();
    const side = Math.min(width, height);
    file = await sharp(buffer).extract({ left: Math.round((width - side) * square[0]), top: Math.round((height - side) * square[1]), width: side, height: side }).png().toBuffer();
  }
  if (enlarge) {
    const { width } = await sharp(file).metadata();
    file = await sharp(file).resize({ width: width * enlarge, kernel: 'lanczos3' }).sharpen({ sigma: 0.9, m1: 0.5, m2: 1.6 }).png().toBuffer();
  }
  if (mirrorLeft) {
    const { height } = await sharp(file).metadata();
    const strip = await sharp(file).extract({ left: mirrorLeft, top: 0, width: mirrorLeft, height }).flop().png().toBuffer();
    file = await sharp(file).composite([{ input: strip, left: 0, top: 0 }]).png().toBuffer();
  }
  // cor predominante: aparece no lugar da foto enquanto ela carrega
  const { dominant } = await sharp(file).stats();
  const color = '#' + [dominant.r, dominant.g, dominant.b].map((v) => v.toString(16).padStart(2, '0')).join('');
  if (soft) await sharp(file).resize({ width: 96 }).blur(0.7).webp({ quality: 60 }).toFile(path.join(OUT_IMG, `${name}-suave.webp`));
  const meta = await sharp(file).metadata();
  const aspect = meta.height / meta.width;
  // a foto do hero ganha uma largura intermediária para o celular
  // as três fotos dos perfis são pedidas cedo no celular: ganham a largura justa (680) e um pouco mais de compressão
  const caso = name.startsWith('caso-');
  // cartões do carrossel: 400 e 560 (telas comuns), 720 e 960 (telas densas); nada maior que o cartão pede
  const wl = square ? [400, 560, 720, 960] : name === 'totem-orelhao' ? [480, 640, 800, 1280] : caso ? [480, 680, 800, 1280] : HERO.includes(name) ? [...WIDTHS, 1920] : WIDTHS;
  const ws = wl.filter((w) => w < meta.width);
  const maxW = Math.min(meta.width, wl[wl.length - 1]);
  if (!ws.includes(maxW)) ws.push(maxW);
  ws.sort((a, b) => a - b);
  for (const w of ws) {
    const base = sharp(file).rotate().resize({ width: w, withoutEnlargement: true });
    await base.clone().avif({ quality: enlarge ? 62 : caso || square ? 44 : 52, effort: 4 }).toFile(path.join(OUT_IMG, `${name}-${w}.avif`));
    await base.clone().webp({ quality: enlarge ? 82 : square ? 70 : 74 }).toFile(path.join(OUT_IMG, `${name}-${w}.webp`));
  }
  // JPG só como fallback, em uma largura (a maior até 1280)
  const fb = ws.filter((w) => w <= 1280).pop();
  await sharp(file).rotate().resize({ width: fb, withoutEnlargement: true }).jpeg({ quality: 74, progressive: true, mozjpeg: true }).toFile(path.join(OUT_IMG, `${name}-${fb}.jpg`));
  manifest[name] = { w: maxW, h: Math.round(maxW * aspect), widths: ws, fallback: fb, color };
  console.log('img', name, ws.join(','));
}

// ---------- logos ----------
// Os 28 parceiros (lista definitiva de nov/2026). Para cada um, a melhor fonte do mesmo logo.
// Saída: WebP em um único tom (a "tinta" é o canal alfa), então o site aplica o mesmo cinza a todos.
// "ink" diz como preservar recortes internos (partes claras dentro de formas coloridas):
//   knockout  = pixels claros e sem cor viram vazado (G da GarageInn, J do Jaime, flor da Intercity)
//   light     = só as partes claras viram tinta (BBZ: letras vazadas nos quadrados)
//   elias     = vazado só dentro dos círculos vermelhos (o texto é branco)
//   shpaisman = o vermelho do símbolo fica mais claro que o bloco preto, para o "S" aparecer
const LOGOS = '03_Logos/';
const NEW = R3 + '03_Logos_Parceiros_nov2026/';
const V = LOGOS + 'svg_vetor/';
const O = LOGOS + 'oficiais/';
const partnerLogos = {
  argoplan: { src: NEW + 'argoplan.png' },
  atrio: { src: LOGOS + 'png_cor_transparente/atrio.png' }, // a versão nova saiu pequena (150 x 24)
  barzel: { src: V + 'barzel.svg' },
  bbz: { src: V + 'bbz.svg', ink: 'light' },
  bresco: { src: O + 'bresco.png' },
  brookfield: { src: NEW + 'brookfield.png' },
  cbre: { src: V + 'cbre.svg' },
  'cushman-wakefield': { src: V + 'cushman-wakefield.svg' },
  cyrela: { src: V + 'cyrela.svg' },
  'elias-victor-nigri': { src: NEW + 'elias-victor-nigri.png', ink: 'elias' },
  garageinn: { src: NEW + 'garageinn.png', ink: 'knockout' },
  hersil: { src: O + 'hersil.svg' },
  housi: { src: NEW + 'housi.png' },
  innova: { src: V + 'innova.svg' },
  intelbras: { src: V + 'intelbras.svg' },
  intercity: { src: NEW + 'intercity.png', ink: 'knockout' },
  jaime: { src: V + 'jaime.svg', ink: 'knockout' },
  jll: { src: V + 'jll.svg' },
  kinea: { src: O + 'kinea.svg' },
  link: { src: LOGOS + 'png_cor_transparente/link.png' },
  livoltek: { src: NEW + 'livoltek.png' },
  patria: { src: LOGOS + 'png_branco/patria.png' },
  safra: { src: O + 'safra.svg', wordmarkOnly: true }, // mesmo logotipo, sem o brasão
  shpaisman: { src: V + 'shpaisman.svg', ink: 'shpaisman' },
  'tishman-speyer': { src: NEW + 'tishman-speyer.png' },
  totvs: { src: V + 'totvs.svg' },
  vitacon: { src: NEW + 'vitacon.png' },
  weg: { src: LOGOS + 'png_branco/weg.png' }, // o SVG tem fundo azul sólido
};
const logoManifest = {};

/** Recorta o viewBox do SVG para o conteúdo visível (usado no logo da própria Eletrix). */
async function cropSvg(svgText) {
  svgText = svgText.replace(/<c2pa:manifest[\s\S]*?(<\/c2pa:manifest>|\/>)/g, '').replace(/ xmlns:c2pa="[^"]*"/g, '');
  const vb = svgText.match(/viewBox="([\d.\-\s]+)"/);
  const wh = svgText.match(/<svg[^>]*\swidth="([\d.]+)(?:px)?"[^>]*\sheight="([\d.]+)(?:px)?"/);
  let [x, y, w, h] = vb ? vb[1].trim().split(/\s+/).map(Number) : [0, 0, Number(wh?.[1]), Number(wh?.[2])];
  if (!w || !h) return { svg: svgText, w: 100, h: 40 };
  const scale = 1600 / w;
  const buf = Buffer.from(svgText);
  const { data, info } = await sharp(buf, { density: 72 * scale }).resize({ width: 1600 }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const opaqueBg = data[3] === 255 && data[(info.width * 4) - 1] === 255;
  // bbox por alfa > 8 e por pixels não-brancos (alguns svgs têm fundo branco)
  let minX = info.width, minY = info.height, maxX = 0, maxY = 0;
  for (let j = 0; j < info.height; j++) {
    for (let i = 0; i < info.width; i++) {
      const k = (j * info.width + i) * 4;
      const a = data[k + 3];
      const nonWhite = data[k] < 245 || data[k + 1] < 245 || data[k + 2] < 245;
      if (a > 8 && (nonWhite || !opaqueBg)) {
        if (i < minX) minX = i; if (i > maxX) maxX = i; if (j < minY) minY = j; if (j > maxY) maxY = j;
      }
    }
  }
  if (maxX <= minX || maxY <= minY) return { svg: svgText, w, h };
  const s = w / info.width;
  const pad = 2;
  const nx = x + Math.max(0, minX - pad) * s;
  const ny = y + Math.max(0, minY - pad) * s;
  const nw = (maxX - minX + 2 * pad) * s;
  const nh = (maxY - minY + 2 * pad) * s;
  const f = (n) => Number(n.toFixed(2));
  let out = svgText
    .replace(/viewBox="[^"]*"/, `viewBox="${f(nx)} ${f(ny)} ${f(nw)} ${f(nh)}"`)
    .replace(/(<svg[^>]*?)\swidth="[^"]*"/, '$1')
    .replace(/(<svg[^>]*?)\sheight="[^"]*"/, '$1');
  if (!/viewBox=/.test(out)) out = out.replace('<svg', `<svg viewBox="${f(nx)} ${f(ny)} ${f(nw)} ${f(nh)}"`);
  return { svg: out, w: f(nw), h: f(nh) };
}

const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Quanto de tinta cada pixel opaco recebe (0 = vazado, 1 = cheio). */
function inkWeight(mode, r, g, b, fx, fy) {
  const L = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  const sat = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
  const paleness = smooth(0.6, 0.8, L) * (1 - smooth(0.22, 0.42, sat));
  if (mode === 'knockout') return 1 - paleness;
  if (mode === 'light') return smooth(0.72, 0.86, L);
  if (mode === 'elias') return fx < 0.43 && fy < 0.52 ? smooth(0.25, 0.5, sat) : 1;
  if (mode === 'shpaisman') return fx < 0.19 && sat > 0.25 && r > g * 1.4 ? 0.42 : 1;
  return 1;
}

async function processLogo(slug) {
  const { src, ink = 'solid', wordmarkOnly } = partnerLogos[slug];
  const file = path.join(SRC, src);
  let input = sharp(file);
  if (file.endsWith('.svg')) {
    const m = await sharp(file).metadata();
    input = sharp(file, { density: Math.min(2400, Math.max(72, (72 * 1400) / m.width)) });
  }
  let { data, info } = await input.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let { width: W, height: H } = info;
  if (wordmarkOnly) {
    // corta o símbolo à esquerda: procura o maior vão de colunas vazias e fica com o que vem depois
    const used = Array.from({ length: W }, (_, x) => { for (let y = 0; y < H; y++) if (data[(y * W + x) * 4 + 3] > 20) return true; return false; });
    let best = [0, 0], from = -1;
    for (let x = 0; x < W; x++) {
      if (!used[x] && from < 0) from = x;
      if (used[x] && from >= 0) { if (from > 0 && x - from > best[1] - best[0]) best = [from, x]; from = -1; }
    }
    const r = await sharp(data, { raw: { width: W, height: H, channels: 4 } }).extract({ left: best[1], top: 0, width: W - best[1], height: H }).raw().toBuffer({ resolveWithObject: true });
    data = r.data; W = r.info.width; H = r.info.height;
  }
  // caixa do conteúdo (antes da tinta, para as frações das regiões)
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (data[(y * W + x) * 4 + 3] > 48) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
  const out = Buffer.alloc(bw * bh * 4);
  let sum = 0;
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
    const k = ((y + y0) * W + (x + x0)) * 4;
    const o = (y * bw + x) * 4;
    // piso de ruído: alguns arquivos têm pixels quase invisíveis no fundo
    const clean = Math.max(0, data[k + 3] - 34) * (255 / 221);
    const a = clean * inkWeight(ink, data[k], data[k + 1], data[k + 2], x / bw, y / bh);
    out[o] = 10; out[o + 1] = 18; out[o + 2] = 32; out[o + 3] = Math.round(a);
    sum += a / 255;
  }
  const dest = path.join(OUT_LOGO, `${slug}.webp`);
  await sharp(out, { raw: { width: bw, height: bh, channels: 4 } }).resize({ width: 560, height: 200, fit: 'inside', withoutEnlargement: true }).webp({ quality: 86, alphaQuality: 96 }).toFile(dest);
  const meta = await sharp(dest).metadata();
  // densidade de tinta: logos cheios parecem maiores e precisam de um pouco menos de área
  logoManifest[slug] = { file: `/logos/${slug}.webp`, w: meta.width, h: meta.height, d: Number((sum / (bw * bh)).toFixed(3)) };
  console.log('logo', slug, `${meta.width}x${meta.height}`, logoManifest[slug].d);
}

async function processBrand() {
  for (const [src, dest] of [
    ['eletrix_logo_transparente_para-fundo-escuro.svg', 'eletrix-logo-escuro.svg'],
    ['eletrix_logo_transparente_para-fundo-claro.svg', 'eletrix-logo-claro.svg'],
    ['eletrix_slogan_carregando-seu-futuro.svg', 'carregando-seu-futuro.svg'],
  ]) {
    const text = fs.readFileSync(path.join(SRC, LOGOS, 'eletrix', src), 'utf8');
    const { svg, w, h } = await cropSvg(text);
    fs.writeFileSync(path.join(OUT_BRAND, dest), svg);
    console.log('brand', dest, w, h);
  }
}

/**
 * Coluna do Estadão sem o retrato: o nome e o título passam para o lugar do quadro, o resto da área
 * vira papel e o fio azul do cabeçalho é refeito com um trecho do próprio fio.
 * Medidas na imagem original (883 x 663).
 */
async function withoutPortrait(file) {
  const meta = await sharp(file).metadata();
  if (meta.width !== 883) throw new Error('A matéria do Estadão mudou de tamanho: confira as medidas do recorte do retrato.');
  const piece = (left, top, width, height) => sharp(file).extract({ left, top, width, height }).png().toBuffer();
  const title = await piece(280, 70, 560, 78);
  return sharp(file).composite([
    { input: await sharp({ create: { width: 652, height: 112, channels: 3, background: '#ffffff' } }).png().toBuffer(), left: 196, top: 42 },
    { input: await piece(60, 56, 120, 14), left: 194, top: 56 },
    { input: await piece(300, 56, 534, 14), left: 314, top: 56 },
    { input: title, left: 206, top: 70 },
  ]).png().toBuffer();
}

/** Barra de status neutra por cima da original: 9:41, sinal, Wi-Fi e bateria sem porcentagem. */
async function cleanStatusBar(file) {
  const { width } = await sharp(file).metadata();
  const { data } = await sharp(file).extract({ left: 4, top: 4, width: 1, height: 1 }).raw().toBuffer({ resolveWithObject: true });
  const bg = `rgb(${data[0]},${data[1]},${data[2]})`;
  // sobre as telas azuis, os ícones ficam brancos
  const ink = 0.2126 * data[0] + 0.7152 * data[1] + 0.0722 * data[2] > 160 ? '#000' : '#fff';
  const k = width / 590;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${Math.round(74 * k)}" viewBox="0 0 590 74">
    <rect width="590" height="74" fill="${bg}"/>
    <text x="70" y="52" font-family="Arial, Helvetica, sans-serif" font-size="25" font-weight="700" fill="${ink}">9:41</text>
    ${statusIcons(ink)}
  </svg>`);
}

/** Sinal, Wi-Fi e bateria, nas medidas de uma tela de 590 px de largura. */
function statusIcons(ink) {
  return `<g fill="${ink}">
      <rect x="418" y="43" width="5" height="9" rx="1.5"/><rect x="427" y="39" width="5" height="13" rx="1.5"/><rect x="436" y="35" width="5" height="17" rx="1.5"/><rect x="445" y="31" width="5" height="21" rx="1.5"/>
      <path d="M472 51.5l-6.5-7.2a9.6 9.6 0 0 1 13 0z"/><path d="M459 37a19 19 0 0 1 26 0l-3.4 3.6a14 14 0 0 0-19.2 0z"/>
      <rect x="497" y="33" width="34" height="18" rx="5" fill="none" stroke="${ink}" stroke-opacity=".4" stroke-width="2"/><rect x="500" y="36" width="28" height="12" rx="3"/><path d="M533 38.5c2 .6 3 2 3 3.500s-1 2.900-3 3.500z" fill-opacity=".45"/>
    </g>`;
}

/**
 * Tela de bloqueio: a operadora, o silencioso e a bateria fraca saem; entram os mesmos ícones neutros das outras
 * telas. O papel de parede é refeito só nas duas caixas dos ícones, interpolando entre a linha de cima e a de baixo
 * na direção da borda diagonal do desenho (assim a borda continua inteira). Medidas na imagem original (852 x 1846).
 */
async function cleanLockBar(file) {
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  if (width !== 852) throw new Error('A tela de bloqueio mudou de tamanho: confira as medidas da barra de status.');
  const source = Buffer.from(data);
  const at = (x, y, c) => {
    const i = Math.min(width - 2, Math.max(0, Math.floor(x))), t = Math.min(1, Math.max(0, x - i));
    return source[(y * width + i) * channels + c] * (1 - t) + source[(y * width + i + 1) * channels + c] * t;
  };
  // caixa: [esquerda, topo, direita, base, quanto a borda anda para a direita a cada linha]
  for (const [x0, y0, x1, y1, slope] of [[78, 30, 204, 86, 0], [608, 30, 806, 98, 0.5]]) {
    for (let y = y0; y <= y1; y++) {
      const k = (y - y0 + 1) / (y1 - y0 + 2);
      for (let x = x0; x <= x1; x++) {
        // nas laterais da caixa o remendo se mistura ao original, sem emenda visível
        const mix = Math.min(1, Math.min(x - x0 + 1, x1 - x + 1) / 6);
        for (let c = 0; c < channels; c++) {
          let top = 0, bottom = 0;
          for (let r = 1; r <= 3; r++) {
            top += at(x - slope * (y - (y0 - r)), y0 - r, c) / 3;
            bottom += at(x + slope * (y1 + r - y), y1 + r, c) / 3;
          }
          const i = (y * width + x) * channels + c;
          data[i] = Math.round(source[i] * (1 - mix) + (top * (1 - k) + bottom * k) * mix);
        }
      }
    }
  }
  const k = width / 590;
  const icons = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${Math.round(74 * k)}" viewBox="0 0 590 74"><g transform="translate(0 -2)">${statusIcons('#fff')}</g></svg>`);
  return sharp(data, { raw: { width, height, channels } }).composite([{ input: icons, top: 0, left: 0 }]).png().toBuffer();
}

/** Foto do hero bem pequena e desfocada: preenche o fundo do hero no desktop (cerca de 1 KB). */
async function processAmbient() {
  await sharp(path.join(SRC, images['totem-orelhao'])).resize({ width: 64 }).blur(1.6).modulate({ saturation: 1.15 }).webp({ quality: 62 }).toFile(path.join(OUT_IMG, 'hero-ambiente.webp'));
  console.log('img hero-ambiente');
}

/**
 * Favicon e ícones a partir do ícone do app. Em 16 e 32 px o desenho original vira borrão,
 * então esses dois usam uma versão redesenhada só com o símbolo.
 */
async function processIcons() {
  const original = await sharp(path.join(SRC, R4, '01_icone-app-eletrix_favicon-e-compartilhamento.png')).trim({ threshold: 10 }).toBuffer();
  const clear = { r: 0, g: 0, b: 0, alpha: 0 };
  const full = (n) => sharp(original).resize(n, n, { fit: 'contain', background: clear, kernel: 'lanczos3' }).png({ compressionLevel: 9 }).toBuffer();
  const simple = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#0a101c"/><path d="M44.5 17.5A18.5 18.5 0 1 0 44.5 46.5" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M3.5 32H15" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cx="34" cy="32" r="8.5" fill="none" stroke="#10b7ff" stroke-width="7"/><path d="M44 32h16.5" stroke="#10b7ff" stroke-width="6" stroke-linecap="round"/></svg>');
  const small = (n) => sharp(simple, { density: 72 * (n / 64) * 4 }).resize(n, n).png({ compressionLevel: 9 }).toBuffer();
  const pub = (f) => path.join(ROOT, 'public', f);

  // favicon.ico com 16, 32 e 48 px (PNG dentro do contêiner ICO)
  // o de 48 px vai em paleta reduzida, para o arquivo pesar pouco
  const entries = [[16, await small(16)], [32, await small(32)], [48, await sharp(await full(48)).png({ palette: true, quality: 90, compressionLevel: 9 }).toBuffer()]];
  const head = Buffer.alloc(6 + 16 * entries.length);
  head.writeUInt16LE(1, 2); head.writeUInt16LE(entries.length, 4);
  let offset = head.length;
  entries.forEach(([n, png], i) => {
    const o = 6 + 16 * i;
    head.writeUInt8(n, o); head.writeUInt8(n, o + 1); head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6);
    head.writeUInt32LE(png.length, o + 8); head.writeUInt32LE(offset, o + 12);
    offset += png.length;
  });
  fs.writeFileSync(pub('favicon.ico'), Buffer.concat([head, ...entries.map((e) => e[1])]));
  fs.writeFileSync(pub('favicon-32.png'), entries[1][1]);
  // o iOS aplica a própria máscara: o ícone vai sobre o mesmo tom escuro, sem transparência
  await sharp({ create: { width: 180, height: 180, channels: 4, background: '#05070d' } }).composite([{ input: await full(180) }]).flatten({ background: '#05070d' }).png({ compressionLevel: 9 }).toFile(pub('apple-touch-icon.png'));
  fs.writeFileSync(pub('icon-192.png'), await full(192));
  fs.writeFileSync(pub('icon-512.png'), await full(512));
  fs.writeFileSync(pub('brand/icone-app.png'), await full(360));
  const icons = [192, 512].map((n) => ({ src: `icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png' }));
  fs.writeFileSync(pub('site.webmanifest'), JSON.stringify({ name: 'Eletrix', short_name: 'Eletrix', lang: 'pt-BR', start_url: './', display: 'browser', background_color: '#050b14', theme_color: '#050b14', icons }, null, 2) + '\n');
  fs.rmSync(pub('favicon.svg'), { force: true });
  console.log('ícones');
}

// uso: node scripts/optimize-images.mjs [img|logos|ambiente|icones] [prefixo, para refazer só algumas imagens]
const only = process.argv[2];
const prefix = process.argv[3];
if (prefix) Object.assign(manifest, JSON.parse(fs.readFileSync(path.join(DATA, 'images.generated.json'), 'utf8')));
if (!only || only === 'img') for (const [n, f] of Object.entries(images)) if (!prefix || n.startsWith(prefix)) await processImage(n, f);
if (!only || only === 'img' || only === 'ambiente') await processAmbient();
if (!only || only === 'img' || only === 'icones') await processIcons();
if (!only || only === 'logos') {
  for (const s of Object.keys(partnerLogos)) await processLogo(s);
  // apaga logos que saíram da lista
  for (const f of fs.readdirSync(OUT_LOGO)) if (!Object.values(logoManifest).some((l) => l.file.endsWith(`/${f}`))) fs.rmSync(path.join(OUT_LOGO, f));
  await processBrand();
}
if (!only || only === 'img') {
  fs.writeFileSync(path.join(DATA, 'images.generated.json'), JSON.stringify(manifest, null, 1));
  // apaga versões que sobraram de fotos trocadas: só fica no repositório o que o site pode pedir
  for (const f of fs.readdirSync(OUT_IMG)) {
    const m = f.match(/^(.+)-(\d+)\.(avif|webp|jpg)$/);
    if (!m) continue;
    const info = manifest[m[1]];
    const wanted = info && (m[3] === 'jpg' ? Number(m[2]) === info.fallback : info.widths.includes(Number(m[2])));
    if (!wanted) fs.rmSync(path.join(OUT_IMG, f));
  }
}
if (!only || only === 'logos') fs.writeFileSync(path.join(DATA, 'logos.generated.json'), JSON.stringify(logoManifest, null, 1));
console.log('ok');
