/**
 * Fonte única dos destinos do menu Soluções, do menu do celular e de "Qual é o seu caso?".
 * No menu, cada item leva à página da solução (é por esses links que o Google monta os sitelinks).
 * Na home, os atalhos que já rolavam até uma seção continuam rolando (`home`).
 * Painel de gestão, Estações e Portfólio não têm página própria: o conteúdo deles é uma seção da home.
 */
import type { IconName } from '@/components/ui/Icon';
import type { Profile } from './solutions';

/** Seções da home. */
export const dest = {
  vaga: '/#vaga',
  sindicos: '/#sindicos',
  it41: '/#it-41',
  hub: '/#eletrix-hub',
  painel: '/#painel',
  estacoes: '/#estacoes',
  portfolio: '/#portfolio',
} as const;

/** Páginas próprias. */
export const pagina = {
  hub: '/eletrix-hub/',
  rent: '/eletrix-rent/',
  troca: '/troca-de-operador/',
  it41: '/adequacao-it-41/',
  laudo: '/laudo-de-demanda/',
  infra: '/infraestrutura-seca/',
  controle: '/controle-de-demanda/',
  vaga: '/instalacao-carregador-residencial/',
  carregadores: '/carregadores/',
  condominios: '/condominios/',
  empresas: '/empresas/',
  app: '/app/',
} as const;

/** O título de cada bloco do menu Soluções leva à página do perfil. */
export const profileHref: Record<Profile, string> = { morador: pagina.vaga, sindico: pagina.condominios, negocio: pagina.empresas };

export type MenuItem = {
  id: string; name: string; tagline: string; icon: IconName; href: string; step?: string; caseLabel?: string;
  /** Linha curta sob o nome na gaveta do celular: para quem é o produto */
  note?: string;
  /** Destino do atalho em "Qual é o seu caso?", quando é diferente do menu */
  home?: string;
  /** Seção da home que acende este item do menu enquanto está na tela */
  section?: string;
};

/** Ordem dos blocos de perfil no menu Soluções (computador e gaveta do celular). */
export const menuProfiles: Profile[] = ['morador', 'negocio', 'sindico'];

/** Menus pequenos do cabeçalho e da gaveta: "App" e "Operações" (onde a Eletrix está, no mapa e nos prédios). */
export const submenus: Record<'app' | 'operacoes', MenuItem[]> = {
  app: [
    { id: 'app', name: 'App', tagline: 'Encontre, recarregue e pague.', icon: 'phoneApp', href: pagina.app, section: 'app' },
    { id: 'painel', name: 'Painel de gestão', tagline: 'O prédio acompanha tudo.', icon: 'chart', href: dest.painel, section: 'painel' },
  ],
  operacoes: [
    { id: 'estacoes', name: 'Estações', tagline: 'O mapa da rede no Brasil.', icon: 'pin', href: dest.estacoes, section: 'estacoes' },
    { id: 'portfolio', name: 'Portfólio', tagline: 'Alguns prédios onde a Eletrix opera.', icon: 'building', href: dest.portfolio, section: 'portfolio' },
  ],
};

export const menu: Record<Profile, MenuItem[]> = {
  morador: [
    { id: 'instalacao-vaga', name: 'Instalação em vaga privativa', tagline: 'Carregue na sua vaga. Pague na sua conta de luz.', icon: 'home', href: pagina.vaga, home: dest.vaga },
    { id: 'carregadores', name: 'Carregadores', caseLabel: 'Carregadores a partir de R$ 2.799', tagline: 'WEG, Intelbras e Livoltek a partir de R$ 2.799.', icon: 'charge', href: pagina.carregadores, home: dest.vaga },
  ],
  sindico: [
    { id: 'laudo-demanda', name: 'Laudo de demanda de energia', tagline: 'Saiba o que o seu prédio aguenta.', icon: 'gauge', href: pagina.laudo, home: dest.sindicos, step: 'Medir' },
    { id: 'infraestrutura-seca', name: 'Infraestrutura seca', tagline: 'Um padrão único e seguro de recarga.', icon: 'route', href: pagina.infra, home: dest.sindicos, step: 'Preparar' },
    { id: 'controle-demanda', name: 'Controle de demanda', tagline: 'Mais carregadores, sem sobrecarga.', icon: 'sliders', href: pagina.controle, home: dest.sindicos, step: 'Controlar' },
    { id: 'it41-sindico', name: 'Adequação à IT-41', tagline: 'Recarga regularizada e pronta para o AVCB.', icon: 'shield', href: pagina.it41, home: dest.it41, step: 'Regularizar' },
  ],
  negocio: [
    { id: 'eletrix-hub', name: 'Eletrix Hub', tagline: 'Recarga tarifada para corporativos e shoppings.', note: 'Recarga tarifada · corporativos e shoppings', icon: 'building', href: pagina.hub, home: dest.hub },
    { id: 'eletrix-rent', name: 'Eletrix Rent', tagline: 'Recarga coletiva para residenciais e hotéis.', note: 'Recarga coletiva · residenciais e hotéis', icon: 'key', href: pagina.rent },
    { id: 'troca-operador', name: 'Troca de operador', tagline: 'Já tem carregadores? Assumimos a operação.', icon: 'refresh', href: pagina.troca },
    { id: 'it41-negocio', name: 'Adequação à IT-41', tagline: 'Segurança e regularização da recarga.', icon: 'shield', href: pagina.it41, home: dest.it41 },
  ],
};
