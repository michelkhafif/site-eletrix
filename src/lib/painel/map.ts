/**
 * Mapa da Grande São Paulo, desenhado à mão em SVG no estilo do mapa do painel (manchas urbanas, represas, rios,
 * rodovias e cidades em posições aproximadas). Não usa imagem nem dados de terceiros.
 */
export type MapFrame = {
  w: number; h: number;
  /** longitude de referência e em que fração da largura ela fica */
  lng: number; at: number;
  /** graus de longitude cobertos pela largura */
  span: number;
  /** latitude no meio da altura */
  lat: number;
  /** tamanho dos nomes das cidades */
  label: number;
};

export function project(f: MapFrame, lng: number, lat: number): [number, number] {
  const k = f.w / f.span;
  return [(lng - (f.lng - f.at * f.span)) * k, f.h / 2 - (lat - f.lat) * (k / 0.917)];
}

type Line = number[];
// listas de [longitude, latitude, ...]
const urban: Line = [-46.9, -23.5, -46.82, -23.47, -46.75, -23.44, -46.68, -23.445, -46.6, -23.43, -46.52, -23.405, -46.46, -23.425, -46.4, -23.46, -46.32, -23.48, -46.29, -23.535, -46.36, -23.555, -46.395, -23.6, -46.43, -23.66, -46.49, -23.7, -46.565, -23.72, -46.6, -23.675, -46.66, -23.69, -46.695, -23.735, -46.745, -23.69, -46.785, -23.66, -46.83, -23.635, -46.795, -23.585, -46.86, -23.565, -46.955, -23.552, -46.93, -23.52];
const parks: Line[] = [
  [-46.72, -23.38, -46.62, -23.35, -46.5, -23.36, -46.48, -23.395, -46.58, -23.428, -46.66, -23.435, -46.725, -23.415],
  [-47.2, -23.63, -46.98, -23.62, -46.88, -23.69, -46.93, -23.76, -47.05, -23.85, -47.2, -23.85],
  [-46.4, -23.7, -46.28, -23.65, -46.15, -23.7, -46.2, -23.85, -46.4, -23.84],
  [-46.45, -23.27, -46.25, -23.25, -46.12, -23.34, -46.28, -23.36, -46.42, -23.33],
];
const water: Line[] = [
  [-46.725, -23.678, -46.737, -23.7, -46.765, -23.71, -46.752, -23.733, -46.778, -23.757, -46.742, -23.75, -46.724, -23.728, -46.702, -23.745, -46.71, -23.713, -46.718, -23.695],
  [-46.665, -23.708, -46.632, -23.728, -46.598, -23.712, -46.588, -23.74, -46.54, -23.722, -46.552, -23.75, -46.495, -23.757, -46.455, -23.74, -46.47, -23.778, -46.535, -23.772, -46.556, -23.805, -46.595, -23.775, -46.632, -23.8, -46.642, -23.752, -46.675, -23.742],
  [-46.4, -23.575, -46.385, -23.6, -46.36, -23.59, -46.372, -23.565],
  [-46.98, -23.66, -46.955, -23.675, -46.935, -23.66, -46.955, -23.648],
  [-46.52, -23.3, -46.49, -23.318, -46.455, -23.3, -46.47, -23.285, -46.5, -23.292],
];
const rivers: Line[] = [
  [-46.15, -23.52, -46.28, -23.5, -46.37, -23.482, -46.45, -23.492, -46.52, -23.512, -46.59, -23.52, -46.66, -23.519, -46.72, -23.517, -46.78, -23.505, -46.84, -23.502, -46.89, -23.473, -46.95, -23.455, -47.03, -23.44, -47.22, -23.41],
  [-46.745, -23.518, -46.724, -23.548, -46.701, -23.575, -46.694, -23.602, -46.704, -23.63, -46.716, -23.66, -46.724, -23.682],
];
const roads: [string, Line, number, number][] = [
  ['SP-348', [-46.73, -23.512, -46.762, -23.462, -46.795, -23.398, -46.845, -23.34, -46.885, -23.24], -46.825, -23.36],
  ['SP-330', [-46.73, -23.522, -46.752, -23.468, -46.74, -23.41, -46.762, -23.34, -46.805, -23.25], -46.748, -23.385],
  ['SP-280', [-46.74, -23.522, -46.8, -23.512, -46.875, -23.507, -46.955, -23.515, -47.06, -23.5, -47.22, -23.48], -46.985, -23.51],
  ['SP-270', [-46.72, -23.575, -46.8, -23.592, -46.88, -23.598, -46.955, -23.615, -47.1, -23.6, -47.22, -23.59], -46.985, -23.612],
  ['BR-116', [-46.73, -23.592, -46.795, -23.622, -46.852, -23.682, -46.905, -23.745, -46.96, -23.84], -46.875, -23.71],
  ['SP-150', [-46.61, -23.572, -46.572, -23.63, -46.548, -23.69, -46.52, -23.752, -46.495, -23.84], -46.515, -23.765],
  ['SP-160', [-46.636, -23.6, -46.622, -23.66, -46.612, -23.722, -46.578, -23.84], -46.614, -23.7],
  ['BR-116', [-46.61, -23.522, -46.55, -23.49, -46.48, -23.452, -46.4, -23.432, -46.33, -23.392, -46.22, -23.33], -46.37, -23.415],
  ['SP-070', [-46.6, -23.524, -46.5, -23.486, -46.4, -23.462, -46.3, -23.457, -46.14, -23.435], -46.29, -23.457],
  ['BR-381', [-46.59, -23.51, -46.575, -23.46, -46.568, -23.4, -46.572, -23.33, -46.548, -23.24], -46.57, -23.37],
  ['SP-021', [-46.47, -23.408, -46.62, -23.415, -46.72, -23.418, -46.785, -23.432, -46.822, -23.47, -46.832, -23.53, -46.832, -23.592, -46.82, -23.65, -46.778, -23.702, -46.7, -23.758, -46.615, -23.762, -46.52, -23.732, -46.44, -23.682, -46.39, -23.6, -46.372, -23.52, -46.4, -23.452, -46.47, -23.408], -46.83, -23.628],
];
const avenues: Line[] = [
  [-46.74, -23.545, -46.68, -23.55, -46.63, -23.545, -46.56, -23.54, -46.47, -23.54, -46.4, -23.54, -46.33, -23.545],
  [-46.655, -23.52, -46.65, -23.57, -46.665, -23.61, -46.69, -23.65],
  [-46.63, -23.52, -46.635, -23.57, -46.64, -23.61, -46.66, -23.665],
  [-46.7, -23.485, -46.64, -23.495, -46.58, -23.485, -46.5, -23.47],
  [-46.62, -23.555, -46.58, -23.59, -46.52, -23.61, -46.46, -23.62, -46.45, -23.665],
  [-46.7, -23.555, -46.655, -23.575, -46.6, -23.6, -46.58, -23.645, -46.53, -23.66, -46.46, -23.667],
  [-46.76, -23.53, -46.79, -23.56, -46.79, -23.61, -46.82, -23.645],
  [-46.66, -23.45, -46.655, -23.49, -46.645, -23.52],
];
const cities: [string, number, number, number][] = [
  ['São Paulo', -46.6, -23.578, 1.5], ['Guarulhos', -46.49, -23.442, 1.28], ['Osasco', -46.808, -23.54, 1.1], ['Barueri', -46.866, -23.566, 1.08],
  ['Santo André', -46.49, -23.652, 1], ['São Bernardo do Campo', -46.575, -23.705, 0.95], ['Diadema', -46.622, -23.688, 0.9], ['Mauá', -46.438, -23.675, 0.95],
  ['Suzano', -46.31, -23.558, 0.95], ['Itaquaquecetuba', -46.34, -23.472, 0.88], ['Arujá', -46.325, -23.362, 0.95], ['Mairiporã', -46.587, -23.318, 0.9],
  ['Caieiras', -46.748, -23.362, 0.9], ['Franco da Rocha', -46.718, -23.315, 0.9], ['Santana de Parnaíba', -46.918, -23.442, 0.9], ['Cotia', -46.92, -23.6, 1],
  ['Itapevi', -46.94, -23.548, 0.9], ['Taboão da Serra', -46.79, -23.618, 0.9], ['Embu das Artes', -46.858, -23.655, 0.9], ['Itapecerica da Serra', -46.85, -23.722, 0.9],
];

export function mapSvg(f: MapFrame): string {
  const pts = (l: Line) => Array.from({ length: l.length / 2 }, (_, i) => project(f, l[i * 2], l[i * 2 + 1]));
  const n = (v: number) => v.toFixed(1);
  /** curva suave pelos pontos médios */
  const smooth = (l: Line, closed = false) => {
    const p = pts(l);
    const mid = (a: [number, number], b: [number, number]) => `${n((a[0] + b[0]) / 2)} ${n((a[1] + b[1]) / 2)}`;
    if (closed) return `M${mid(p[p.length - 1], p[0])}${p.map((a, i) => `Q${n(a[0])} ${n(a[1])} ${mid(a, p[(i + 1) % p.length])}`).join('')}Z`;
    return `M${n(p[0][0])} ${n(p[0][1])}${p.slice(1, -1).map((a, i) => `Q${n(a[0])} ${n(a[1])} ${mid(a, p[i + 2])}`).join('')}L${n(p[p.length - 1][0])} ${n(p[p.length - 1][1])}`;
  };
  const s = f.label / 12.5;
  const road = (l: Line) => smooth(l);
  const shields = roads.map(([name, , lng, lat]) => {
    const [x, y] = project(f, lng, lat);
    if (x < 10 || x > f.w - 10 || y < 8 || y > f.h - 8) return '';
    return `<rect x="${n(x - 21 * s)}" y="${n(y - 8 * s)}" width="${n(42 * s)}" height="${n(16 * s)}" rx="${n(3 * s)}" fill="#fff" stroke="#7d8894" stroke-width=".9"/><text x="${n(x)}" y="${n(y + 3.3 * s)}" font-size="${n(9 * s)}" font-weight="700" fill="#4a545f" text-anchor="middle">${name}</text>`;
  }).join('');
  const names = cities.map(([name, lng, lat, k]) => {
    const [x, y] = project(f, lng, lat);
    if (x < 0 || x > f.w || y < 0 || y > f.h) return '';
    return `<text x="${n(x)}" y="${n(y)}" font-size="${n(f.label * k)}" font-weight="${k > 1.05 ? 700 : 600}" fill="${k > 1.05 ? '#161b22' : '#3f4a56'}" text-anchor="middle" stroke="#fff" stroke-width="${n(3.2 * s)}" stroke-linejoin="round" paint-order="stroke">${name}</text>`;
  }).join('');
  return `<svg class="pn-map" viewBox="0 0 ${f.w} ${f.h}" preserveAspectRatio="xMidYMid slice">
<defs><pattern id="pn-ruas" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(23)"><path d="M0 4H26M0 17H26M6 0V26M19 0V26" stroke="#fff" stroke-width="1.3" fill="none"/></pattern></defs>
<rect width="${f.w}" height="${f.h}" fill="#c9ecd9"/>
${parks.map((p) => `<path d="${smooth(p, true)}" fill="#aee0c3"/>`).join('')}
<path d="${smooth(urban, true)}" fill="#e8eaee"/><path d="${smooth(urban, true)}" fill="url(#pn-ruas)"/>
${water.map((p) => `<path d="${smooth(p, true)}" fill="#93d3ee"/>`).join('')}
${rivers.map((p) => `<path d="${smooth(p)}" fill="none" stroke="#93d3ee" stroke-width="${n(4 * s)}" stroke-linecap="round"/>`).join('')}
${avenues.map((p) => `<path d="${road(p)}" fill="none" stroke="#ccd2da" stroke-width="${n(4.2 * s)}" stroke-linecap="round"/><path d="${road(p)}" fill="none" stroke="#fff" stroke-width="${n(2.4 * s)}" stroke-linecap="round"/>`).join('')}
${roads.map(([, p]) => `<path d="${road(p)}" fill="none" stroke="#94a6bb" stroke-width="${n(5 * s)}" stroke-linecap="round"/>`).join('')}
${roads.map(([, p]) => `<path d="${road(p)}" fill="none" stroke="#c3d1e0" stroke-width="${n(2.6 * s)}" stroke-linecap="round"/>`).join('')}
${shields}${names}
</svg>`;
}
