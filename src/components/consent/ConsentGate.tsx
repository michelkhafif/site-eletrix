'use client';
import { useEffect, useState, type ComponentType } from 'react';
import { onOpenPreferences, readConsent } from '@/lib/consent';

type Panel = ComponentType<{ open: number }>;

/**
 * Porta do aviso de cookies: o aviso e o painel só são baixados quando precisam aparecer (primeira visita,
 * um instante depois de a página carregar, ou "Preferências de cookies"). Não pesam na primeira pintura.
 */
export function ConsentGate() {
  const [Component, setComponent] = useState<Panel | null>(null);
  const [open, setOpen] = useState(0);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const load = () => import('./CookieConsent').then((m) => setComponent(() => m.CookieConsent)).catch(() => {});
    const later = () => { timer = setTimeout(() => { if (!readConsent()) load(); }, 900); };
    if (document.readyState === 'complete') later();
    else window.addEventListener('load', later, { once: true });
    const stop = onOpenPreferences(() => { setOpen((n) => n + 1); load(); });
    return () => { clearTimeout(timer); window.removeEventListener('load', later); stop(); };
  }, []);

  return Component ? <Component open={open} /> : null;
}
