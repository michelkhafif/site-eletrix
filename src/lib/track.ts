/** Conversões medidas (só chegam a alguma ferramenta com consentimento: ver Analytics.tsx). Sem dados pessoais. */
export type TrackEvent = { name: 'clique_whatsapp' | 'clique_telefone' | 'clique_baixar_app' | 'envio_formulario'; params: Record<string, string> };
export const eventName = 'eletrix:conversao';
export const track = (event: TrackEvent) => window.dispatchEvent(new CustomEvent<TrackEvent>(eventName, { detail: event }));
