/**
 * As telas do painel de gestão, recriadas em HTML e SVG a partir das capturas do painel real (mesma disposição e
 * cores): nítidas em qualquer tamanho e com peças que se movem (pins, barras, linhas). Este módulo é baixado só
 * quando a seção se aproxima. Duas montagens: "wide" (notebook, 1280 × 800) e "tall" (tablet, 720 × 960). Toda
 * medida é em "u", a unidade do desenho, que acompanha a largura da tela do aparelho.
 */
import { brands, byHour, charts, events, overview, stations, weeks, type Status } from './data';
import { mapSvg, project, type MapFrame } from './map';
import { screenCss } from './css';

export type Layout = 'wide' | 'tall';

/** "12u" vira calc(var(--u)*12). */
export const u = (css: string) => css.replace(/(-?\d*\.?\d+)u(?![\w-])/g, 'calc(var(--u)*$1)');
const box = (x: number, y: number, w: number, h: number, extra = '') => u(`left:${x}u;top:${y}u;width:${w}u;height:${h}u;${extra}`);

const paths: Record<string, string> = {
  grid: '<path d="M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z" fill="currentColor" stroke="none"/>',
  station: '<circle cx="12" cy="12" r="9"/><path d="M9.5 8v3M14.5 8v3M8 11h8v1a4 4 0 0 1-8 0zM12 16v3"/>',
  swap: '<path d="M4 8h15l-4-4M20 16H5l4 4"/>',
  link: '<path d="M9 15l6-6M10 6l2-2a4.5 4.5 0 0 1 6.4 6.4l-2 2M14 18l-2 2a4.5 4.5 0 0 1-6.4-6.4l2-2"/>',
  user: '<circle cx="12" cy="8" r="4" fill="currentColor" stroke="none"/><path d="M4 21a8 7 0 0 1 16 0z" fill="currentColor" stroke="none"/>',
  userPlus: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 6.5 0 0 1 13-2M18 12v8M14 16h8"/>',
  tag: '<path d="M3 12V3h9l9 9-9 9z" fill="currentColor"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5l1.4 2.8 3.1-.6.7 3.1 3 1.2-1.5 3 1.5 3-3 1.2-.7 3.1-3.1-.6-1.4 2.8-1.4-2.8-3.1.6-.7-3.1-3-1.2 1.5-3-1.5-3 3-1.2.7-3.1 3.1.6z"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4" fill="currentColor"/>',
  chart: '<path d="M4 20V11M10 20V6M16 20v-7M3 21h18M4 8l6-5 6 6 5-5"/>',
  bell: '<path d="M6 17V10a6 6 0 0 1 12 0v7l2 2H4zM10 21h4" fill="currentColor"/>',
  file: '<path d="M6 3h9l4 4v14H6zM9 11h7M9 15h7"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.6 2.6 0 1 1 3.6 2.4c-.8.4-1.1 1-1.1 1.8M12 17v.5"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M15 9c-.6-1-1.7-1.5-3-1.5-1.7 0-3 .9-3 2.2 0 3.1 6 1.6 6 4.6 0 1.3-1.3 2.2-3 2.2-1.3 0-2.5-.5-3.1-1.6M12 5.5v13"/>',
  horn: '<path d="M4 10v4h3l9 5V5l-9 5zM19 9v6"/>',
  plug: '<circle cx="12" cy="12" r="10"/><path d="M9.5 6.5V10M14.5 6.5V10M7.5 10h9v1.5a4.5 4.5 0 0 1-9 0zM12 16v4.5"/>',
  pin: '<path d="M12 22s7-7 7-12.5a7 7 0 0 0-14 0C5 15 12 22 12 22z"/><circle cx="12" cy="9.5" r="2.6"/>',
  calendar: '<path d="M4 6h16v15H4zM4 10h16M8 3v5M16 3v5"/>',
  bolt: '<path d="M13.5 2L5 14h6l-1.5 8L19 9.5h-6.2z" fill="currentColor" stroke="none"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',
  down: '<path d="M7 9.5l5 5 5-5z" fill="currentColor" stroke="none"/>',
  up: '<path d="M12 20V5M6 11l6-6 6 6"/>',
  download: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
};
const icon = (name: string, size: number, color = 'currentColor', stroke = 1.9) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" style="${u(`width:${size}u;height:${size}u;color:${color};flex:none`)}">${paths[name]}</svg>`;

const pinColor: Record<Status, string> = { livre: '#12a012', ocupada: '#f57c0c', fora: '#868d96' };
const pinSvg = (color: string) =>
  `<svg viewBox="0 0 32 42"><ellipse cx="16" cy="39.5" rx="7" ry="2.5" fill="#000" opacity=".18"/><path d="M16 39C16 39 2.5 24.5 2.5 15.5a13.500 13.500 0 0 1 27 0C29.5 24.500 16 39 16 39z" fill="${color}" stroke="#fff" stroke-width="1.8"/><circle cx="16" cy="15.5" r="8" fill="#fff"/><path d="M17.600 8.500l-6 8h4l-1.200 6.500 6.200-8.500h-4.200z" fill="${color}"/></svg>`;

/** Mapa com os pins das oito estações (cada um acende na sua vez) e o aviso da recarga que acaba de começar. */
function mapBlock(f: MapFrame, pinW: number, toastSize: number) {
  const order = [6, 1, 5, 7, 3, 2, 4, 0];
  const pins = stations.map((s, i) => {
    const [x, y] = project(f, s.lng, s.lat);
    const first = i === 0;
    return `<span class="pn-pin${first ? ' pn-pin-new' : ''}" data-s="${s.status}" style="left:${((x / f.w) * 100).toFixed(2)}%;top:${((y / f.h) * 100).toFixed(2)}%;--i:${order.indexOf(i)};${u(`width:${pinW}u;height:${pinW * 1.31}u`)}">${first ? '<i></i>' : ''}${pinSvg(pinColor[s.status])}</span>`;
  }).join('');
  const [tx, ty] = project(f, stations[0].lng, stations[0].lat);
  const toast = `<span class="pn-toast" style="left:${((tx / f.w) * 100).toFixed(2)}%;top:${((ty / f.h) * 100).toFixed(2)}%;${u(`margin-top:-${pinW * 1.31 + 12}u;font-size:${toastSize}u`)}"><span class="pn-toast-icon">${icon('bolt', toastSize * 1.25, '#fff')}</span><span><b>Recarga iniciada pelo app</b><em>${stations[0].name} · agora</em></span></span>`;
  return `${mapSvg(f)}${pins}${toast}`;
}

const donut = (x: number, y: number, size: number, share: number, label: string, rest: string, lead: string) =>
  `<span class="pn-donut" style="${box(x, y, size, size)}"><i style="background:conic-gradient(${lead} 0 ${share}%,${rest} ${share}% 100%)"></i><b style="${u(`font-size:${size * 0.23}u`)}">${label}</b></span>`;

const spark = (color: string, kind: 'area' | 'bars') =>
  kind === 'area'
    ? `<svg class="pn-spark" viewBox="0 0 200 60" preserveAspectRatio="none"><path d="M0 44C22 50 34 22 58 27S92 52 118 38 150 8 172 18 190 30 200 20V60H0Z" fill="${color}" opacity=".13"/></svg>`
    : `<svg class="pn-spark" viewBox="0 0 200 60" preserveAspectRatio="none">${[22, 34, 18, 42, 28, 50, 31, 56, 38, 45, 26, 52].map((h, i) => `<rect x="${i * 17 + 1}" y="${60 - h}" width="13" height="${h}" fill="${color}" opacity=".12"/>`).join('')}</svg>`;

type Spec = { title: string; values: number[]; max: number; ticks: string[]; color: string; labels?: string[] };

function barCard(x: number, y: number, w: number, h: number, c: Spec, f: number) {
  const left = f * 3.6, top = f * 3.2, bottom = f * 2.4, right = f;
  const ph = h - top - bottom;
  const grid = c.ticks.map((t, i) => {
    const gy = top + ph - (ph * i) / (c.ticks.length - 1);
    return `<span class="pn-grid" style="${u(`left:${left}u;right:${right}u;top:${gy}u`)}"></span><span class="pn-tick" style="${u(`left:0;width:${left - f * 0.5}u;top:${gy - f * 0.55}u;font-size:${f * 0.78}u`)}">${t}</span>`;
  }).join('');
  const slot = (w - left - right) / c.values.length;
  const bars = c.values.map((v, i) => {
    const bh = (ph * v) / c.max;
    return `<span class="pn-bar" style="${box(left + slot * i + slot * 0.1, top + ph - bh, slot * 0.8, bh, `background:${c.color};--i:${i}`)}"></span><span class="pn-xlabel" style="${u(`left:${left + slot * i}u;width:${slot}u;top:${top + ph + f * 0.55}u;font-size:${f * 0.74}u`)}">${(c.labels ?? weeks)[i]}</span>`;
  }).join('');
  return `<div class="pn-card" style="${box(x, y, w, h)}"><h5 style="${u(`left:${f}u;top:${f * 0.85}u;font-size:${f * 1.06}u`)}">${c.title}</h5>${grid}${bars}</div>`;
}

function pieCard(x: number, y: number, w: number, h: number, f: number) {
  let sum = 0;
  const slices = brands.map(([, pct, color], i) => {
    const s = `<circle r="25" cx="50" cy="50" pathLength="100" stroke="${color}" stroke-dasharray="${pct} ${100 - pct}" stroke-dashoffset="${-sum}" style="--i:${i}"/>`;
    sum += pct;
    return s;
  }).join('');
  const d = Math.min(h - f * 4.2, w * 0.46);
  const legend = brands.map(([name, pct, color], i) => `<li style="--i:${i}"><i style="background:${color}"></i><span>${name}</span><b>${pct.toLocaleString('pt-BR', { minimumFractionDigits: 1 })}%</b></li>`).join('');
  return `<div class="pn-card" style="${box(x, y, w, h)}"><h5 style="${u(`left:${f}u;top:${f * 0.85}u;font-size:${f * 1.06}u`)}">Marcas de veículos cadastrados</h5><svg class="pn-pie" viewBox="0 0 100 100" style="${box(f * 1.4, f * 3.1 + (h - f * 4.2 - d) / 2, d, d)}"><g transform="rotate(-90 50 50)" fill="none" stroke-width="50">${slices}</g></svg><ul class="pn-legend-list" style="${box(f * 2.6 + d, f * 3, w - d - f * 3.8, h - f * 3.6, `font-size:${f * 0.86}u`)}">${legend}</ul></div>`;
}

function hoursCard(x: number, y: number, w: number, h: number, f: number) {
  const left = f * 2.8, top = f * 3, bottom = f * 2.1, ph = h - top - bottom, max = 16, slot = (w - left - f) / 24;
  const grid = [0, 4, 8, 12, 16].map((t) => {
    const gy = top + ph - (ph * t) / max;
    return `<span class="pn-grid" style="${u(`left:${left}u;right:${f}u;top:${gy}u`)}"></span><span class="pn-tick" style="${u(`left:0;width:${left - f * 0.5}u;top:${gy - f * 0.55}u;font-size:${f * 0.76}u`)}">${t}</span>`;
  }).join('');
  const bars = byHour.map((v, i) => `<span class="pn-bar" style="${box(left + slot * i + slot * 0.12, top + ph - (ph * v) / max, slot * 0.76, (ph * v) / max, `background:#a8e03f;--i:${i * 0.3}`)}"></span>${i % 3 === 0 ? `<span class="pn-xlabel" style="${u(`left:${left + slot * i - slot * 0.5}u;width:${slot * 2}u;top:${top + ph + f * 0.45}u;font-size:${f * 0.74}u`)}">${i}h</span>` : ''}`).join('');
  return `<div class="pn-card" style="${box(x, y, w, h)}"><h5 style="${u(`left:${f}u;top:${f * 0.85}u;font-size:${f * 1.06}u`)}">Horários mais populares</h5>${grid}${bars}</div>`;
}

const select = (x: number, y: number, w: number, h: number, text: string, f: number) =>
  `<span class="pn-select" style="${box(x, y, w, h, `font-size:${f}u;padding:0 ${f * 0.7}u`)}">${text}${icon('down', f * 1.3, '#111', 1)}</span>`;
const button = (x: number, y: number, w: number, h: number, text: string, f: number, kind = '', glyph = '') =>
  `<span class="pn-btn ${kind}" style="${box(x, y, w, h, `font-size:${f}u;gap:${f * 0.45}u`)}">${glyph ? icon(glyph, f * 1.15) : ''}${text}</span>`;
const pageTitle = (x: number, y: number, glyph: string, text: string, f: number) =>
  `<div class="pn-title" style="${u(`left:${x}u;top:${y}u;font-size:${f}u;gap:${f * 0.5}u`)}">${icon(glyph, f, '#10151c')}<b>${text}</b></div>`;

/* ------------------------------------------------------------------ NOTEBOOK */
const wideMap: MapFrame = { w: 880, h: 518, lng: -46.63, at: 0.6, span: 0.92, lat: -23.53, label: 12.5 };

function wideOverview() {
  const card = (x: number, title: string, body: string) => `<div class="pn-card" style="${box(x, 66, 384, 130)}"><h6 style="${u('left:18u;top:15u;font-size:13u')}">${title}</h6>${body}</div>`;
  const stat = (x: number, w: number, glyph: string, color: string, value: string, label: string, arrow = color) =>
    `<span class="pn-stat" style="${box(x, 42, w, 40, `color:${color};gap:9u;font-size:31u`)}">${glyph ? icon(glyph, 36) : ''}<b>${value}</b></span><span class="pn-stat" style="${box(x, 94, w, 20, `gap:6u;font-size:13.5u`)}">${icon('up', 14, arrow, 2.4)}${label}</span>`;
  const side = (y: number, title: string, value: string, color: string, glyph: string, kind: 'area' | 'bars') =>
    `<div class="pn-card pn-metric" style="${box(912, y, 288, 162)}">${spark(color, kind)}<h6 style="${u('left:18u;top:16u;font-size:13u')}">${title}</h6><span class="pn-stat" style="${box(0, 62, 288, 42, `color:${color};gap:8u;font-size:32u`)}">${glyph ? icon(glyph, 32) : ''}<b>${value}</b></span><span class="pn-stat" style="${box(0, 122, 288, 20, 'gap:6u;font-size:13.5u')}">${icon('up', 14, color, 2.4)}Total no período</span></div>`;
  const list = events.map(([time, name], i) => `<li style="--i:${i}"><i></i><span>30/11/26 ${time} - ${name}: Estação iniciada.</span></li>`).join('');
  const legend = ([['Disponível', '#12a012'], ['Ocupado', '#f57c0c'], ['Manutenção', '#0b3d78'], ['Indisponível', '#868d96']] as const).map(([t, c]) => `<span><i style="background:${c}"></i>${t}</span>`).join('');
  return `${pageTitle(18, 20, 'grid', 'Visão Geral', 24)}
<span class="pn-period" style="${u('left:196u;top:24u;font-size:14u;gap:7u')}">Selecione um período: ${icon('calendar', 17, '#0a8ee0')}<b>01/11/2026 - 30/11/2026</b></span>
${card(16, 'USUÁRIOS', stat(20, 172, 'userPlus', '#149414', overview.users, 'Usuários cadastrados') + stat(196, 172, 'plug', '#0a6cf0', overview.charged, 'Usuários carregaram'))}
${card(416, 'ESTAÇÕES', stat(20, 172, 'pin', '#e6231b', '8', 'Total de estações') + donut(240, 12, 80, 25, '25%', '#5fd27b', '#f57c0c') + `<span class="pn-stat" style="${box(196, 100, 172, 20, 'gap:6u;font-size:13.5u')}">${icon('up', 14, '#f57c0c', 2.4)}Total de ocupadas</span>`)}
${card(816, 'SUSTENTABILIDADE', stat(20, 172, '', '#4ccb70', overview.co2, 'kg de CO₂ economizados', '#4ccb70') + donut(240, 12, 80, 62, overview.trees, '#dde1e6', '#4ccb70') + `<span class="pn-stat" style="${box(196, 100, 172, 20, 'gap:6u;font-size:13.5u')}">${icon('up', 14, '#4ccb70', 2.4)}Árvores cultivadas</span>`)}
<div class="pn-card pn-mapcard" style="${box(16, 212, 880, 518)}">${mapBlock(wideMap, 27, 13.5)}
<span class="pn-toggle" style="${u('left:12u;top:12u;font-size:14u')}"><b>Mapa</b><span>Satélite</span></span>
<div class="pn-events" style="${box(12, 58, 262, 448, 'font-size:12.5u')}"><p>Procure por estações${icon('down', 15, '#9aa3ad', 1)}</p><ul>${list}</ul></div>
<div class="pn-legend" style="${u('right:12u;bottom:12u;font-size:12u')}"><b>LEGENDAS</b>${legend}</div></div>
${side(212, 'TOTAL DE kWh CONSUMIDOS', overview.kwh, '#0a6cf0', 'bolt', 'area')}
${side(390, 'CUSTO ESTIMADO NO PERÍODO', overview.cost, '#e6231b', '', 'bars')}
${side(568, 'RECEITA ESTIMADA NO PERÍODO', overview.revenue, '#0f9f8f', '', 'area')}`;
}

function wideCharts() {
  const f = 13, w = 384, x = [16, 416, 816];
  return `${pageTitle(18, 20, 'chart', 'Gráficos', 24)}
${select(704, 16, 160, 34, 'Todos os usuários', 12.5)}${select(876, 16, 156, 34, 'Todas as estações', 12.5)}${select(1044, 16, 156, 34, 'Últimos 28 dias', 12.5)}
${barCard(x[0], 64, w, 224, charts.hours, f)}${barCard(x[1], 64, w, 224, charts.sessions, f)}${barCard(x[2], 64, w, 224, charts.energy, f)}
${barCard(x[0], 300, w, 224, charts.range, f)}${barCard(x[1], 300, w, 224, charts.stay, f)}${pieCard(x[2], 300, w, 224, f)}
${hoursCard(16, 536, 1184, 194, f)}`;
}

const lit = (s: Status) => `<span class="pn-conn" data-s="${s}">${icon('plug', 22, '#fff', 1.7)}</span>`;

function wideStations() {
  const cols: [string, number][] = [['Nome', 34], ['UF', 348], ['Cidade', 436], ['Recargas', 604], ['kWh', 742], ['Heartbeat', 890], ['Conector', 1090]];
  const head = cols.map(([t, x]) => `<span class="pn-cell" style="${u(`left:${x - 16}u;top:0;height:42u;font-size:14u`)}"><b>${t}</b>${t === 'Conector' ? '' : icon('down', 16, '#222', 1)}</span>`).join('');
  const rows = stations.map((s, i) => {
    const cell = (x: number, html: string) => `<span class="pn-cell" style="${u(`left:${x - 16}u;top:0;height:64u;font-size:14u`)}">${html}</span>`;
    return `<div class="pn-card pn-row" style="${box(16, 160 + i * 71, 1184, 64, `--i:${i}`)}">${cell(34, `<span class="pn-name"><b>${s.name}</b><em>${s.code}</em></span>`)}${cell(348, 'SP')}${cell(436, s.city)}${cell(604, `${icon('plug', 19, '#149414')}${s.sessions}`)}${cell(742, `${icon('bolt', 17, '#0a6cf0')}${s.kwh}`)}${cell(890, s.beat)}<span class="pn-cell" style="${u('left:1090u;top:0;height:64u')}">${lit(s.status)}</span></div>`;
  }).join('');
  return `${pageTitle(18, 20, 'station', 'Estações', 24)}
<span class="pn-select pn-search" style="${box(16, 60, 322, 40, 'font-size:13u;padding:0 12u')}">Procure por nome, UF ou cidade${icon('search', 18, '#333')}</span>
${select(354, 60, 190, 40, 'Todos os grupos', 12.5)}${select(556, 60, 172, 40, 'Todas as estações', 12.5)}
${button(748, 60, 134, 40, 'Relatório', 13.5, 'pn-export', 'file')}${button(894, 60, 156, 40, 'Download Excel', 13.5, 'pn-export', 'download')}${button(1062, 60, 138, 40, 'Nova Estação', 13.5, 'pn-primary')}
<div class="pn-card" style="${box(16, 112, 1184, 42)}">${head}</div>${rows}`;
}

/* ------------------------------------------------------------------ TABLET */
const tallMap: MapFrame = { w: 688, h: 448, lng: -46.6, at: 0.5, span: 0.68, lat: -23.52, label: 15.5 };

function tallOverview() {
  const card = (x: number, y: number, title: string, value: string, color: string, glyph: string, kind?: 'area' | 'bars') =>
    `<div class="pn-card pn-metric" style="${box(x, y, 336, 126)}">${kind ? spark(color, kind) : ''}<h6 style="${u('left:20u;top:17u;font-size:18u')}">${title}</h6><span class="pn-stat pn-start" style="${box(20, 56, 296, 48, `color:${color};gap:8u;font-size:40u`)}">${glyph ? icon(glyph, 36) : ''}<b>${value}</b></span></div>`;
  return `<span class="pn-period" style="${u('left:18u;top:18u;font-size:19u;gap:9u')}">${icon('calendar', 23, '#0a8ee0')}<b>01/11/2026 - 30/11/2026</b></span>
${card(16, 56, 'kWh CONSUMIDOS', overview.kwh, '#0a6cf0', 'bolt', 'area')}${card(368, 56, 'RECEITA ESTIMADA', overview.revenue, '#0f9f8f', '', 'area')}
${card(16, 198, 'CUSTO ESTIMADO', overview.cost, '#e6231b', '', 'bars')}${card(368, 198, 'ESTAÇÕES', '8', '#e6231b', 'pin')}
${donut(590, 214, 96, 25, '25%', '#5fd27b', '#f57c0c')}<span class="pn-note" style="${u('left:500u;top:286u;font-size:15u')}">ocupadas</span>
<div class="pn-card pn-mapcard" style="${box(16, 340, 688, 448)}">${mapBlock(tallMap, 38, 20)}
<div class="pn-legend pn-legend-row" style="${u('left:12u;bottom:12u;font-size:16u')}"><span><i style="background:#12a012"></i>Disponível</span><span><i style="background:#f57c0c"></i>Ocupado</span><span><i style="background:#868d96"></i>Indisponível</span></div></div>`;
}

function tallCharts() {
  const f = 18;
  return `${select(16, 14, 216, 46, 'Últimos 28 dias', 17)}${select(244, 14, 244, 46, 'Todas as estações', 17)}
${barCard(16, 74, 688, 244, charts.energy, f)}${barCard(16, 332, 336, 232, { ...charts.sessions, title: 'Recargas', labels: ['08/11', '15/11', '22/11', '29/11'] }, 15)}${barCard(368, 332, 336, 232, { ...charts.stay, title: 'Permanência' }, 15)}
${hoursCard(16, 578, 688, 232, 16)}`;
}

function tallStations() {
  const rows = stations.map((s, i) => `<div class="pn-card pn-row" style="${box(16, 80 + i * 90, 688, 80, `--i:${i}`)}"><span class="pn-name" style="${u('position:absolute;left:20u;top:15u;font-size:21u;max-width:370u')}"><b>${s.name}</b><em>${s.city} · SP</em></span><span class="pn-cell pn-end" style="${u('right:196u;top:0;height:80u;font-size:19u')}">${icon('plug', 24, '#149414')}${s.sessions}</span><span class="pn-cell pn-end" style="${u('right:76u;top:0;height:80u;font-size:19u')}">${icon('bolt', 21, '#0a6cf0')}${s.kwh.split(',')[0]}</span><span class="pn-cell" style="${u('right:18u;top:0;height:80u')}">${lit(s.status)}</span></div>`).join('');
  return `${button(16, 14, 220, 50, 'Relatório', 19, 'pn-export', 'file')}${button(250, 14, 240, 50, 'Download Excel', 19, 'pn-export', 'download')}${rows}`;
}

/* ------------------------------------------------------------------ MOLDURA DO SISTEMA */
export function renderScreen(layout: Layout, logo: string): string {
  const wide = layout === 'wide';
  const pages = (wide ? [wideOverview, wideCharts, wideStations] : [tallOverview, tallCharts, tallStations])
    .map((p, i) => `<div class="pn-page pn-page-${i}">${p()}</div>`).join('');
  const top = `<div class="pn-top"><img src="${logo}" alt="" width="652" height="89"/><span class="pn-user">${icon('horn', wide ? 19 : 25)}${icon('gear', wide ? 19 : 25)}Administração</span></div>`;
  const nav = wide
    ? `<div class="pn-side"><i class="pn-side-on"></i>${['grid', 'station', 'swap', 'link', 'user', 'tag', 'gear', 'target', 'chart', 'bell', 'file', 'help', 'coin'].map((n, i) => `<span class="pn-i${i}">${icon(n, 20)}</span>`).join('')}</div>`
    : `<div class="pn-tabs"><i class="pn-tabs-on"></i>${([['grid', 'Visão geral'], ['chart', 'Gráficos'], ['station', 'Estações']] as const).map(([n, t], i) => `<span class="pn-t${i}">${icon(n, 25)}${t}</span>`).join('')}</div>`;
  return `<style>${u(screenCss)}</style><div class="pn-ui" data-l="${layout}"><div class="pn-view"><div class="pn-track">${pages}</div></div>${top}${nav}</div>`;
}
