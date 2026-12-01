/**
 * Dados das telas do painel de gestão. São ILUSTRATIVOS (não são números oficiais da Eletrix e não aparecem em
 * outro lugar do site), mas coerentes entre si: 8 estações, 2 ocupadas (25%), 165 recargas e 2.091 kWh em 28 dias.
 */
export type Status = 'livre' | 'ocupada' | 'fora';

export const stations: { name: string; code: string; city: string; sessions: string; kwh: string; beat: string; status: Status; lat: number; lng: number }[] = [
  { name: 'Ed. Aurora - 5', code: 'Eletrix101', city: 'São Paulo', sessions: '390', kwh: '5.474,72', beat: '01/12/26 01:30', status: 'ocupada', lat: -23.561, lng: -46.656 },
  { name: 'Ed. Horizonte - 1', code: 'Eletrix102', city: 'São Paulo', sessions: '199', kwh: '4.316,36', beat: '01/12/26 01:30', status: 'livre', lat: -23.588, lng: -46.71 },
  { name: 'Ed. Vista Park - Externo 2', code: 'Eletrix103', city: 'Barueri', sessions: '677', kwh: '9.830,09', beat: '01/12/26 01:29', status: 'livre', lat: -23.486, lng: -46.872 },
  { name: 'Ed. Vista Park - Externo 1', code: 'Eletrix104', city: 'Barueri', sessions: '533', kwh: '7.396,02', beat: '01/12/26 01:30', status: 'ocupada', lat: -23.515, lng: -46.838 },
  { name: 'Cond. Vila Bela 5', code: 'Eletrix105', city: 'Arujá', sessions: '574', kwh: '11.660,38', beat: '30/11/26 15:58', status: 'fora', lat: -23.4, lng: -46.325 },
  { name: 'Ed. Portal Sul', code: 'Eletrix106', city: 'São Paulo', sessions: '324', kwh: '4.773,05', beat: '01/12/26 01:31', status: 'livre', lat: -23.655, lng: -46.7 },
  { name: 'Ed. Alameda 4', code: 'Eletrix107', city: 'São Paulo', sessions: '445', kwh: '7.369,08', beat: '01/12/26 01:30', status: 'livre', lat: -23.622, lng: -46.634 },
  { name: 'Ed. Jardim das Artes', code: 'Eletrix108', city: 'São Paulo', sessions: '535', kwh: '6.639,43', beat: '01/12/26 01:31', status: 'livre', lat: -23.537, lng: -46.566 },
];

export const events = [
  ['18:42', 'Ed. Aurora - 5'], ['18:35', 'Ed. Vista Park - Externo 1'], ['17:58', 'Ed. Alameda 4'],
  ['17:29', 'Ed. Portal Sul'], ['16:44', 'Ed. Horizonte - 1'], ['16:10', 'Ed. Jardim das Artes'],
];

/** Visão geral: 01/11/2026 a 30/11/2026. */
export const overview = { users: '277', charged: '93', co2: '1.026,15', trees: '6', kwh: '2.386,40', cost: 'R$ 2.028,44', revenue: 'R$ 3.531,87' };

export const weeks = ['08 - 14 Nov', '15 - 21 Nov', '22 - 28 Nov', '29 - 05 Dez'];
export const charts = {
  hours: { title: 'Duração nos últimos 28 dias (h)', values: [84, 92, 101, 22], max: 120, ticks: ['0', '30', '60', '90', '120'], color: '#2a22d1' },
  sessions: { title: 'Recargas nos últimos 28 dias', values: [47, 52, 55, 11], max: 60, ticks: ['0', '15', '30', '45', '60'], color: '#1784ea' },
  energy: { title: 'Consumo nos últimos 28 dias (kWh)', values: [570, 630, 776, 115], max: 800, ticks: ['0', '200', '400', '600', '800'], color: '#16c4ee' },
  range: { title: 'Autonomia nos últimos 28 dias (km)', values: [3710, 4100, 5040, 750], max: 6000, ticks: ['0', '1.500', '3.000', '4.500', '6.000'], color: '#22c865' },
  stay: { title: 'Tempo de permanência', values: [28, 41, 66, 30], max: 80, ticks: ['0', '20', '40', '60', '80'], color: '#2a22d1', labels: ['<1h', '1h-2h', '2h-4h', '>4h'] },
};
export const brands: [string, number, string][] = [
  ['BYD', 34.1, '#ff5a5f'], ['Não definido', 27.8, '#1590ff'], ['GWM', 16.2, '#74d58c'], ['Volvo', 11.4, '#ffd000'], ['Caoa Chery', 6, '#ff9416'], ['Outros', 4.5, '#6a0090'],
];
/** Recargas por hora do dia (0 h a 23 h); a soma é 165. */
export const byHour = [1, 0, 0, 0, 0, 1, 3, 9, 15, 14, 12, 9, 11, 11, 10, 9, 10, 12, 12, 11, 7, 4, 3, 1];
