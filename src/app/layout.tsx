import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { WhatsAppFloat } from '@/components/layout/WhatsAppFloat';
import { MotionProvider } from '@/components/ui/MotionProvider';
import { Analytics } from '@/components/layout/Analytics';
import { BackToTop } from '@/components/layout/BackToTop';
import { ConsentGate } from '@/components/consent/ConsentGate';
import { SupportDialog } from '@/components/support/SupportDialog';
import { SITE_URL, site, withBase } from '@/config/site';
import { ogDefault } from '@/lib/seo';

// Fontes variáveis self-hosted (subconjunto latin, cobre o português). Build sem dependência de rede.
const display = localFont({ src: '../fonts/manrope-latin-wght-normal.woff2', weight: '200 800', variable: '--font-display', display: 'swap' });
const text = localFont({ src: '../fonts/inter-latin-wght-normal.woff2', weight: '100 900', variable: '--font-text', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL + '/'),
  applicationName: site.name,
  title: { default: 'Eletrix | Carregando seu futuro', template: '%s' },
  robots: site.indexable ? { index: true, follow: true } : { index: false, follow: false, nocache: true },
  ...(site.isProduction ? { verification: { google: site.google.siteVerification } } : {}),
  icons: {
    // o Google usa nos resultados um ícone quadrado de 48 px ou múltiplo disso: vão o .ico (com 48) e o de 192
    icon: [{ url: withBase('/favicon.ico'), sizes: '16x16 32x32 48x48' }, { url: withBase('/favicon-32.png'), type: 'image/png', sizes: '32x32' }, { url: withBase('/icon-192.png'), type: 'image/png', sizes: '192x192' }],
    apple: withBase('/apple-touch-icon.png'),
  },
  manifest: withBase('/site.webmanifest'),
  // páginas sem metadados próprios (como a 404) também compartilham com a imagem da marca
  openGraph: { type: 'website', locale: 'pt_BR', siteName: site.name, images: [{ url: ogDefault.url, width: 1200, height: 630, alt: ogDefault.alt }] },
  twitter: { card: 'summary_large_image', images: [ogDefault.url] },
  formatDetection: { telephone: false },
  referrer: 'strict-origin-when-cross-origin',
};

// "cover" deixa o fundo escuro ocupar as áreas do entalhe; o conteúdo é afastado com env(safe-area-inset-*)
export const viewport: Viewport = { themeColor: '#050B14', colorScheme: 'light', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

const motionScript = `try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('motion')}catch(e){}`;
// Um toque no menu antes de o JavaScript do site carregar não se perde: fica anotado (o botão já responde) e o
// cabeçalho abre a gaveta assim que assume a página.
const earlyMenuScript = `addEventListener('click',function(e){if(!window.eletrixMenuReady&&e.target.closest&&e.target.closest('[data-menu-button]')){window.eletrixMenuAsked=true;document.documentElement.classList.add('menu-asked')}},true)`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${text.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionScript }} />
        <script dangerouslySetInnerHTML={{ __html: earlyMenuScript }} />
        <link rel="stylesheet" href={withBase('/print.css')} media="print" />
      </head>
      <body>
        <Header />
        {/* tabIndex: o link "Pular para o conteúdo" leva o foco do teclado até aqui em todos os navegadores */}
        <main id="conteudo" tabIndex={-1} style={{ minHeight: '60vh' }}>{children}</main>
        <Footer />
        <BackToTop />
        <WhatsAppFloat />
        <SupportDialog />
        <MotionProvider />
        <Analytics />
        <ConsentGate />
      </body>
    </html>
  );
}
