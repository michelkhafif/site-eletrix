import type { Metadata } from 'next';
import { LegacyRedirect } from '@/components/sections/LegacyRedirect';
import { absoluteUrl } from '@/config/site';

/** Rota do site anterior (eletrix.mobi). */
export const metadata: Metadata = {
  title: 'Página movida | Eletrix',
  alternates: { canonical: absoluteUrl('/') },
};

export default function Page() {
  return <LegacyRedirect to="/#portfolio" label="os endereços da rede" />;
}
