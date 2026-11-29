/** Itens do menu principal: um link direto ou um grupo que abre um menu. */
export type MenuId = 'solucoes' | 'operacoes';
export type NavLink = { href: string; label: string };
export type NavMenu = { menu: MenuId; label: string };
export type NavEntry = NavLink | NavMenu;
