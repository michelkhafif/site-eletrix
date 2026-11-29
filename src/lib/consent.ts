/**
 * Consentimento de cookies (LGPD). A escolha fica no navegador, com data e versão; não é perguntada de novo
 * até mudar a versão (categorias ou textos) ou passar um ano. Nada de análise ou marketing carrega sem ela.
 */
export type Choice = { analytics: boolean; marketing: boolean };
export type Consent = Choice & { version: number; date: string };

export const CONSENT_KEY = 'eletrix-consentimento';
/** Suba este número quando mudarem as categorias ou o que cada uma faz: todos serão perguntados de novo. */
export const CONSENT_VERSION = 1;
const MAX_AGE = 365 * 24 * 60 * 60 * 1000;

const CHANGED = 'eletrix:consent';
const OPEN = 'eletrix:consent-open';

/** quando o navegador bloqueia o armazenamento, a escolha vale até a pessoa sair da página */
let memory: Consent | null = null;

export function readConsent(): Consent | null {
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY);
    if (!raw) return memory;
    const c = JSON.parse(raw) as Consent;
    if (c.version !== CONSENT_VERSION || typeof c.analytics !== 'boolean' || typeof c.marketing !== 'boolean') return null;
    if (!(Date.now() - Date.parse(c.date) < MAX_AGE)) return null;
    return c;
  } catch {
    return memory;
  }
}

export function saveConsent(choice: Choice) {
  memory = { analytics: choice.analytics, marketing: choice.marketing, version: CONSENT_VERSION, date: new Date().toISOString() };
  try { window.localStorage.setItem(CONSENT_KEY, JSON.stringify(memory)); } catch {}
  window.dispatchEvent(new CustomEvent<Consent>(CHANGED, { detail: memory }));
}

export function onConsent(listener: (c: Consent) => void): () => void {
  const handle = (e: Event) => listener((e as CustomEvent<Consent>).detail);
  window.addEventListener(CHANGED, handle);
  return () => window.removeEventListener(CHANGED, handle);
}

export const openPreferences = () => window.dispatchEvent(new Event(OPEN));
export function onOpenPreferences(listener: () => void): () => void {
  window.addEventListener(OPEN, listener);
  return () => window.removeEventListener(OPEN, listener);
}
