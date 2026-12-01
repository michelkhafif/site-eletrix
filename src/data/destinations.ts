/**
 * Fonte única dos destinos do menu Soluções, do menu do celular e de "Qual é o seu caso?".
 * Quase tudo leva a uma seção da home; Rent e Troca de operador vão direto para o contato.
 */
import type { IconName } from '@/components/ui/Icon';
import type { Profile } from './solutions';
import { contactHref } from './services';

export const dest = {
  vaga: '/#vaga',
  sindicos: '/#sindicos',
  it41: '/#it-41',
  hub: '/#eletrix-hub',
  app: '/#app',
  painel: '/#painel',
  estacoes: '/#estacoes',
  portfolio: '/#portfolio',
  rent: contactHref({ interesse: 'eletrix-rent' }),
  troca: contactHref({ interesse: 'troca-operador' }),
} as const;

export type MenuItem = {
  id: string; name: string; tagline: string; icon: IconName; href: string; step?: string; caseLabel?: string;
  /** Linha curta sob o nome na gaveta do celular: para quem é o produto */
  note?: string;
};

/** Ordem dos blocos de perfil no menu Soluções (computador e gaveta do celular). */
export const menuProfiles: Profile[] = ['morador', 'negocio', 'sindico'];

/** Menus pequenos do cabeçalho e da gaveta: "App" e "Operações" (onde a Eletrix está, no mapa e nos prédios). */
export const submenus: Record<'app' | 'operacoes', MenuItem[]> = {
  app: [
    { id: 'app', name: 'App', tagline: 'Encontre, recarregue e pague.', icon: 'phoneApp', href: dest.app },
    { id: 'painel', name: 'Painel de gestão', tagline: 'O prédio acompanha tudo.', icon: 'chart', href: dest.painel },
  ],
  operacoes: [
    { id: 'estacoes', name: 'Estações', tagline: 'O mapa da rede no Brasil.', icon: 'pin', href: dest.estacoes },
    { id: 'portfolio', name: 'Portfólio', tagline: 'Alguns prédios onde a Eletrix opera.', icon: 'building', href: dest.portfolio },
  ],
};

export const menu: Record<Profile, MenuItem[]> = {
  morador: [
    { id: 'instalacao-vaga', name: 'Instalação em vaga privativa', tagline: 'Carregue na sua vaga. Pague na sua conta de luz.', icon: 'home', href: dest.vaga },
    { id: 'carregadores', name: 'Carregadores', caseLabel: 'Carregadores a partir de R$ 2.799', tagline: 'WEG, Intelbras e Livoltek a partir de R$ 2.799.', icon: 'charge', href: dest.vaga },
  ],
  sindico: [
    { id: 'laudo-demanda', name: 'Laudo de demanda de energia', tagline: 'Saiba o que o seu prédio aguenta.', icon: 'gauge', href: dest.sindicos, step: 'Medir' },
    { id: 'infraestrutura-seca', name: 'Infraestrutura seca', tagline: 'Um padrão único e seguro de recarga.', icon: 'route', href: dest.sindicos, step: 'Preparar' },
    { id: 'controle-demanda', name: 'Controle de demanda', tagline: 'Mais carregadores, sem sobrecarga.', icon: 'sliders', href: dest.sindicos, step: 'Controlar' },
    { id: 'it41-sindico', name: 'Adequação à IT-41', tagline: 'Recarga regularizada e pronta para o AVCB.', icon: 'shield', href: dest.it41, step: 'Regularizar' },
  ],
  negocio: [
    { id: 'eletrix-hub', name: 'Eletrix Hub', tagline: 'Recarga tarifada para corporativos e shoppings.', note: 'Recarga tarifada · corporativos e shoppings', icon: 'building', href: dest.hub },
    { id: 'eletrix-rent', name: 'Eletrix Rent', tagline: 'Recarga coletiva para residenciais e hotéis.', note: 'Recarga coletiva · residenciais e hotéis', icon: 'key', href: dest.rent },
    { id: 'troca-operador', name: 'Troca de operador', tagline: 'Já tem carregadores? Assumimos a operação.', icon: 'refresh', href: dest.troca },
    { id: 'it41-negocio', name: 'Adequação à IT-41', tagline: 'Segurança e regularização da recarga.', icon: 'shield', href: dest.it41 },
  ],
};
