'use client';
import { useEffect } from 'react';
import { site } from '@/config/site';
import { onConsent, readConsent, type Choice } from '@/lib/consent';
import { eventName, type TrackEvent } from '@/lib/track';

type Gtag = (...a: unknown[]) => void;
type Fbq = ((...a: unknown[]) => void) & { callMethod?: (...a: unknown[]) => void; queue: unknown[][]; loaded: boolean; version: string; push: unknown };
type Win = Window & { dataLayer?: unknown[]; gtag?: Gtag; fbq?: Fbq; _fbq?: Fbq; [key: `ga-disable-${string}`]: boolean };

const script = (src: string) => {
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
};

/** Apaga os cookies de uma categoria recusada depois de ter sido aceita (no domínio e nos domínios acima). */
function forget(prefixes: string[]) {
  const names = document.cookie.split(';').map((c) => c.split('=')[0].trim()).filter((n) => prefixes.some((p) => n.startsWith(p)));
  const parts = location.hostname.split('.');
  const domains = ['', ...parts.map((_, i) => `; domain=.${parts.slice(i).join('.')}`)];
  for (const name of names) for (const domain of domains) document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`;
}

/** Google Consent Mode v2: tudo negado por padrão; só o que a pessoa aceitou é liberado. */
const signals = (c: Choice) => ({
  analytics_storage: c.analytics ? 'granted' : 'denied',
  ad_storage: c.marketing ? 'granted' : 'denied',
  ad_user_data: c.marketing ? 'granted' : 'denied',
  ad_personalization: c.marketing ? 'granted' : 'denied',
});

/**
 * GA4 e Meta Pixel: só em produção, com ID configurado e com o aceite da categoria. Antes disso nenhum
 * pedido sai para esses serviços. Também mede as conversões (WhatsApp, telefone, app e formulário), sem
 * enviar nenhum dado pessoal. Eventos documentados no GO-LIVE.md.
 */
export function Analytics() {
  const { ga4Id, metaPixelId } = site.analytics;
  const enabled = site.isProduction && Boolean(ga4Id || metaPixelId);

  useEffect(() => {
    if (!enabled) return;
    const w = window as unknown as Win;
    let choice: Choice = { analytics: false, marketing: false };

    const apply = (c: Choice) => {
      choice = c;
      if (ga4Id) {
        w[`ga-disable-${ga4Id}`] = !c.analytics;
        if (c.analytics && !w.gtag) {
          w.dataLayer = w.dataLayer || [];
          // o gtag.js só reconhece comandos enviados como o objeto "arguments" (um array comum é ignorado)
          w.gtag = function gtag() {
            // eslint-disable-next-line prefer-rest-params
            w.dataLayer!.push(arguments);
          };
          w.gtag('consent', 'default', signals({ analytics: false, marketing: false }));
          w.gtag('consent', 'update', signals(c));
          w.gtag('js', new Date());
          w.gtag('config', ga4Id);
          script(`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`);
        } else if (w.gtag) w.gtag('consent', 'update', signals(c));
        if (!c.analytics) forget(['_ga', '_gid', '_gat']);
      }
      if (metaPixelId) {
        if (c.marketing && !w.fbq) {
          // mesma fila do código oficial do Pixel: o fbevents.js assume as chamadas quando termina de carregar
          const fbq = ((...a: unknown[]) => (fbq.callMethod ? fbq.callMethod(...a) : void fbq.queue.push(a))) as Fbq;
          fbq.queue = [];
          fbq.loaded = true;
          fbq.version = '2.0';
          fbq.push = fbq;
          w.fbq = fbq;
          w._fbq = fbq;
          fbq('init', metaPixelId);
          fbq('track', 'PageView');
          script('https://connect.facebook.net/en_US/fbevents.js');
        } else if (w.fbq) w.fbq('consent', c.marketing ? 'grant' : 'revoke');
        if (!c.marketing) forget(['_fbp', '_fbc']);
      }
    };

    const saved = readConsent();
    if (saved) apply(saved);
    const stop = onConsent(apply);

    const send = ({ name, params }: TrackEvent) => {
      if (choice.analytics) w.gtag?.('event', name, params);
      if (choice.marketing) w.fbq?.('track', name === 'envio_formulario' ? 'Lead' : name === 'clique_baixar_app' ? 'ViewContent' : 'Contact', params);
    };
    const custom = (e: Event) => send((e as CustomEvent<TrackEvent>).detail);
    const click = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.getAttribute('href') ?? '';
      const pagina = location.pathname;
      if (href.startsWith('https://wa.me/')) send({ name: 'clique_whatsapp', params: { canal: href.includes(site.contact.whatsappSupport) ? 'suporte' : 'comercial', pagina } });
      else if (href.startsWith('tel:')) send({ name: 'clique_telefone', params: { canal: href.includes(site.contact.support0800Tel) ? 'suporte' : 'comercial', pagina } });
      else if (href === site.app.download || href === site.app.downloadDesktop || href === site.app.appStore || href === site.app.playStore) send({ name: 'clique_baixar_app', params: { loja: href === site.app.appStore || href === site.app.downloadDesktop ? 'app_store' : href === site.app.playStore ? 'google_play' : 'redirecionador', pagina } });
    };
    document.addEventListener('click', click, true);
    window.addEventListener(eventName, custom);
    return () => { stop(); document.removeEventListener('click', click, true); window.removeEventListener(eventName, custom); };
  }, [enabled, ga4Id, metaPixelId]);

  return null;
}
