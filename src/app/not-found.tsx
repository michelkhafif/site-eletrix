import Link from 'next/link';
import type { Metadata } from 'next';
import { Container, Section } from '@/components/ui/Section';
import { Button } from '@/components/ui/Button';
import { Unplugged } from '@/components/sections/Unplugged';
import { SiteSearch } from '@/components/sections/SiteSearch';
import { whatsappLink } from '@/config/site';
import { wa } from '@/data/whatsapp';

export const metadata: Metadata = { title: 'Página não encontrada | Eletrix', robots: { index: false, follow: false } };

export default function NotFound() {
  return (
    <Section tone="dark" className="!pt-[calc(var(--header-h)+48px)]">
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_0.9fr]">
          <div>
            <p className="eyebrow mb-4">Erro 404</p>
            <h1 className="text-h1 max-w-2xl">Essa página não está por aqui.</h1>
            <p className="mt-5 max-w-xl text-lead text-muted-dark">O endereço pode ter mudado ou ter sido digitado errado. Estes caminhos devolvem a energia.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href="/" size="lg">Ir para a página inicial</Button>
              <Button href={whatsappLink(wa.geral)} variant="onDark" size="lg" icon="whatsapp">Falar com a Eletrix</Button>
            </div>
          </div>
          <Unplugged />
        </div>
        <SiteSearch />
        <p className="mt-8 text-muted-dark">Problema em uma estação? <Link href="/suporte/" className="text-brand-400 underline underline-offset-4">Abrir o suporte</Link>.</p>
      </Container>
    </Section>
  );
}
