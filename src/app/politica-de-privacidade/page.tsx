import Link from 'next/link';
import { pageMeta } from '@/lib/seo';
import { LegalPage } from '@/components/sections/LegalPage';
import { PreferencesButton } from '@/components/consent/PreferencesButton';
import { site } from '@/config/site';

const PATH = '/politica-de-privacidade/';
export const metadata = pageMeta(PATH);

/** Inventário do que o site guarda ou pode guardar no navegador (rodada 5). Mudou o inventário? Suba CONSENT_VERSION. */
const storage = [
  { name: 'eletrix-consentimento', category: 'Necessário', purpose: 'Guarda a sua escolha sobre cookies, com a data e a versão do aviso.', time: '12 meses, ou até você mudar' },
  { name: 'eletrix-wa-balao', category: 'Necessário', purpose: 'Lembra que você fechou a mensagem do botão de WhatsApp.', time: 'Até fechar a aba' },
  { name: '_ga e _ga_* (Google Analytics)', category: 'Análise', purpose: 'Estatísticas de visitas: páginas vistas, origem e cliques em contato.', time: 'Até 2 anos' },
  { name: '_fbp e _fbc (Meta Pixel)', category: 'Marketing', purpose: 'Mede o resultado de anúncios no Instagram e no Facebook.', time: 'Até 90 dias' },
];

export default function PrivacyPage() {
  const a = site.contact.address;
  return (
    <LegalPage path={PATH} name="Política de privacidade" title="Política de privacidade" lead="Como a Eletrix coleta, usa e protege os dados pessoais enviados pelo site, em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018)." updated="29 de novembro de 2026">
      <h2>1. Quem é o controlador</h2>
      <p>O controlador dos dados pessoais tratados por este site é a <strong>{site.legalName}</strong>, inscrita no CNPJ sob o nº {site.cnpj}, com sede na {a.street}, {a.district}, {a.city}/{a.state}, CEP {a.zip}, que opera sob a marca <strong>Eletrix</strong>.</p>

      <h2>2. Quais dados coletamos</h2>
      <p>Coletamos apenas os dados que você nos envia ao preencher um formulário ou ao nos contatar:</p>
      <ul>
        <li><strong>Identificação e contato:</strong> nome, telefone, e-mail.</li>
        <li><strong>Sobre o seu caso:</strong> o seu perfil, o serviço de interesse, o nome da empresa, do empreendimento ou do condomínio, o endereço informado e a mensagem que você escrever.</li>
        <li><strong>Dados técnicos de navegação:</strong> endereço IP, tipo de navegador e páginas acessadas, registrados pela infraestrutura de hospedagem e pelos serviços de formulário.</li>
      </ul>
      <p>Ao clicar em um botão de WhatsApp, você é levado ao aplicativo de mensagens, e a conversa passa a seguir as regras do próprio WhatsApp.</p>

      <h2>3. Para que usamos os dados</h2>
      <ul>
        <li>Responder à sua solicitação, agendar visita técnica e elaborar propostas.</li>
        <li>Entrar em contato por telefone, WhatsApp ou e-mail sobre o assunto que você nos trouxe.</li>
        <li>Melhorar o site e o atendimento.</li>
        <li>Cumprir obrigações legais e regulatórias.</li>
      </ul>
      <p>Não vendemos dados pessoais e não os usamos para finalidades incompatíveis com as descritas aqui.</p>

      <h2>4. Bases legais</h2>
      <p>Os dados enviados pelos formulários são tratados para atender ao seu pedido, como <strong>procedimentos preliminares relacionados a contrato</strong> feitos a seu pedido, e, quando aplicável, com base no <strong>legítimo interesse</strong> da Eletrix em responder a contatos e melhorar os seus serviços, respeitados os seus direitos. Cookies de análise e de marketing dependem do seu <strong>consentimento</strong>, que pode ser retirado a qualquer momento.</p>

      <h2>5. Com quem compartilhamos</h2>
      <p>Os dados podem ser tratados por prestadores que viabilizam o site e o atendimento, sempre para as finalidades acima: o serviço de envio de formulários, que entrega a mensagem ao e-mail da Eletrix; a infraestrutura de hospedagem do site; e as ferramentas de comunicação usadas pelo time comercial. Também poderemos compartilhar dados quando exigido por lei ou por ordem de autoridade competente.</p>

      <h2 id="cookies">6. Cookies e armazenamento no navegador</h2>
      <p>Cookies e recursos parecidos são pequenos registros guardados no seu navegador. O site usa o <strong>necessário</strong> para funcionar. Ferramentas de <strong>análise</strong> e de <strong>marketing</strong> só carregam se você permitir no aviso de cookies: antes disso, nenhum pedido é enviado a elas.</p>
      <p>{site.analytics.ga4Id || site.analytics.metaPixelId ? 'As ferramentas abaixo marcadas como Análise e Marketing são usadas somente com a sua permissão.' : 'Hoje nenhuma ferramenta de análise ou de marketing está ativa neste site. A lista abaixo mostra o que é usado e o que poderá ser ativado, sempre com a sua permissão.'}</p>
      <div className="mt-5 overflow-x-auto rounded-2xl border border-hair" tabIndex={0} role="region" aria-label="Tabela de cookies">
        <table className="w-full min-w-[34rem] text-left text-[0.92rem] text-fg-muted">
          <thead className="bg-card text-fg">
            <tr>{['Nome', 'Categoria', 'Para quê', 'Por quanto tempo'].map((h) => <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-hair">
            {storage.map((s) => (
              <tr key={s.name} className="align-top">
                <th scope="row" className="px-4 py-3 font-semibold text-fg [overflow-wrap:anywhere]">{s.name}</th>
                <td className="px-4 py-3">{s.category}</td>
                <td className="px-4 py-3">{s.purpose}</td>
                <td className="px-4 py-3">{s.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>Os prazos do Google Analytics e do Meta Pixel são os padrões informados por esses provedores, que podem tratar os dados fora do Brasil. O site não usa fontes nem mapas de terceiros: eles são arquivos do próprio site. Links para WhatsApp, lojas de aplicativos, Instagram e imprensa só levam dados a esses serviços quando você clica.</p>
      <p>Você pode mudar a sua escolha a qualquer momento, pelo botão abaixo ou em “Preferências de cookies”, no fim de qualquer página. Também é possível apagar os cookies nas configurações do navegador.</p>
      <p><PreferencesButton className="inline-flex min-h-11 items-center rounded-full bg-ink-900 px-5 font-semibold text-white transition hover:bg-ink-800" /></p>

      <h2>7. Por quanto tempo guardamos</h2>
      <p>Guardamos os dados pelo tempo necessário para atender à sua solicitação, para manter o relacionamento comercial e para cumprir obrigações legais. Depois disso, os dados são eliminados ou anonimizados.</p>

      <h2>8. Seus direitos</h2>
      <p>Nos termos do art. 18 da LGPD, você pode, a qualquer momento: confirmar se tratamos seus dados; acessá-los; corrigir dados incompletos ou desatualizados; pedir a anonimização, o bloqueio ou a eliminação de dados desnecessários; pedir a portabilidade; saber com quem compartilhamos; e revogar o consentimento.</p>
      <p>Para exercer qualquer desses direitos, escreva para <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>. Responderemos dentro do prazo legal. Você também pode apresentar reclamação à Autoridade Nacional de Proteção de Dados (ANPD).</p>
      {/* TODO: nomear o encarregado (DPO) antes do lançamento (REDESIGN-PENDENCIAS.md) */}
      <p data-pendente="dpo"><strong>Encarregado pelo tratamento de dados pessoais:</strong> a ser indicado pela Eletrix. Até lá, os pedidos são recebidos pelo e-mail acima.</p>

      <h2>9. Segurança</h2>
      <p>Adotamos medidas técnicas e administrativas razoáveis para proteger os dados contra acesso não autorizado, perda e alteração. Nenhum sistema é totalmente imune a riscos, e, em caso de incidente relevante, seguiremos o que determina a LGPD.</p>

      <h2>10. Alterações desta política</h2>
      <p>Podemos atualizar esta política para refletir mudanças no site ou na lei. A data da última atualização aparece no topo da página.</p>

      <h2>11. Contato</h2>
      <p>Dúvidas sobre esta política ou sobre o tratamento dos seus dados: <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>. Veja também os nossos <Link href="/termos-de-uso/">termos de uso</Link>.</p>
    </LegalPage>
  );
}
