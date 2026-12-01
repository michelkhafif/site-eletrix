import { pageMeta } from '@/lib/seo';
import { JsonLd } from '@/components/seo/JsonLd';
import { organizationLd, websiteLd } from '@/lib/jsonld';
import { BASE_PATH, site } from '@/config/site';
import { Hero, LogoStrip } from '@/components/sections/home';
import { WhichCase, HubFeature, Journey, Stations, Why, SwitchOperator, AppSection, Testimonials, PressSection, HomeDuvidas } from '@/components/sections/HomeSections';
import { FinalContact } from '@/components/sections/FinalContact';
import { VagaSection } from '@/components/sections/VagaSection';
import { It41Section } from '@/components/sections/It41Section';
import { PanelSection } from '@/components/sections/PanelSection';
import { ScrollScenes } from '@/components/ui/ScrollScenes';

export const metadata = pageMeta('/');

/** Âncoras do site anterior que ainda circulam em links: cada uma leva ao lugar novo. */
const oldAnchors: Record<string, string> = {
  '#solutions': '#solucoes', '#cases': site.flags.showPlaceholderTestimonials ? '#depoimentos' : '#estacoes', '#faq': '#duvidas',
  '#media': '/imprensa/', '#partners': '/parceiros/', '#sobre': '/sobre/',
};
const legacyHashes = `(function(){var t=${JSON.stringify(oldAnchors)}[location.hash];if(t)location.replace(t.charAt(0)==='#'?t:${JSON.stringify(BASE_PATH)}+t)})()`;

export default function Home() {
  return (
    <>
      <JsonLd data={organizationLd()} />
      <JsonLd data={websiteLd()} />
      <Hero />
      <LogoStrip />
      <WhichCase />
      <HubFeature />
      <AppSection />
      {/* o motorista usa o app; o empreendimento acompanha tudo no painel */}
      <PanelSection />
      <VagaSection />
      <Journey />
      <It41Section />
      <Stations />
      <Why />
      <SwitchOperator />
      <Testimonials />
      <PressSection />
      <HomeDuvidas />
      <div className="closing" data-scene="closing"><FinalContact seal /></div>
      <ScrollScenes />
      <script dangerouslySetInnerHTML={{ __html: legacyHashes }} />
    </>
  );
}
