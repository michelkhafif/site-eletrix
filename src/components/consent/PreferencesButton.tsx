'use client';
import { openPreferences } from '@/lib/consent';

/** "Preferências de cookies": reabre o painel. Sem JavaScript não há o que mudar, pois nada opcional carrega. */
export function PreferencesButton({ className = '' }: { className?: string }) {
  return <button type="button" aria-haspopup="dialog" className={className} onClick={openPreferences}>Preferências de cookies</button>;
}
