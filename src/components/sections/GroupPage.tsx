import Link from 'next/link';
import { PageHero } from '@/components/sections/PageHero';
import { Band } from '@/components/sections/Band';
import { RelatedLinks } from '@/components/sections/Blocks';
import { CTABand } from '@/components/sections/CTABand';
import { Icon } from '@/components/ui/Icon';
import { groups, groupHref, guidesByGroup, type Guide } from '@/data/guides';
import { wa } from '@/data/whatsapp';

/** Lista de artigos no mesmo desenho do bloco "Dúvidas sobre…". */
export function GuideList({ items }: { items: Guide[] }) {
  return (
    <ul className="mt-4 grid gap-x-10 gap-y-1 md:grid-cols-2">
      {items.map((g) => (
        <li key={g.slug}>
          <Link href={g.href} prefetch={false} className="group flex min-h-12 items-center justify-between gap-4 border-b border-ink-900/10 py-2.5 font-medium text-ink-900 hover:text-accent">
            <span>{g.title}</span>
            <Icon name="arrowRight" size={16} className="shrink-0 text-accent transition group-hover:translate-x-0.5" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function GroupPage({ group }: { group: (typeof groups)[number] }) {
  const href = groupHref(group.id);
  return (
    <>
      <PageHero
        crumbs={[{ name: 'Central de dúvidas', href: '/guias/' }, { name: group.name, href }]}
        eyebrow="Central de dúvidas"
        title={group.title}
        lead={group.intro}
      />
      <Band tone="light" id="artigos" eyebrow={group.name} title="Perguntas e respostas.">
        <GuideList items={guidesByGroup(group.id)} />
        <p className="mt-8"><Link href={group.service.href} className="font-semibold text-accent underline underline-offset-4">{group.service.label}</Link>{' · '}<Link href="/perguntas-frequentes/" className="font-semibold text-accent underline underline-offset-4">Perguntas frequentes</Link></p>
      </Band>
      <Band tone="paper" id="temas" eyebrow="Outros assuntos" title="Continue na central de dúvidas.">
        <RelatedLinks items={groups.filter((g) => g.id !== group.id).map((g) => ({ href: groupHref(g.id), title: g.name, text: g.intro }))} />
        <p className="mt-8"><Link href="/guias/" className="font-semibold text-accent underline underline-offset-4">Central de dúvidas</Link></p>
      </Band>
      <CTABand title="Ficou com alguma dúvida?" text="O time técnico responde no WhatsApp, sem compromisso." whatsappMessage={wa.geral} bg="pinheiros-one-fachada" />
    </>
  );
}
