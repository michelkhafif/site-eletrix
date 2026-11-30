# eletrix.mobi no ar

O site novo substituiu o anterior em **30/11/2026**. Hospedagem: GitHub Pages (repositório `michelkhafif/site-eletrix`). DNS: Hostinger.

## O que falta (para você)

1. **Ativar o formulário (2 minutos, faça primeiro).** O serviço FormSubmit mandou um e-mail para **admin@eletrix5.com.br** com o link **Activate Form** (olhe também o spam). Clique nele. Depois, envie um teste em https://eletrix.mobi/contato/ e confira a chegada. Não há chave nem senha. Até a ativação, quem enviar vê um aviso com dois botões que levam os dados preenchidos ao WhatsApp comercial ou ao e-mail.
2. **Google Search Console:** em https://search.google.com/search-console, abra a propriedade `eletrix.mobi` (a marca de verificação do site anterior foi mantida; se a propriedade não existir, crie-a com o prefixo de URL `https://eletrix.mobi/`). Menu **Sitemaps** → envie `https://eletrix.mobi/sitemap.xml`. Em **Inspeção de URL**, peça a indexação de `/`, `/eletrix-hub/`, `/condominios/`, `/instalacao-carregador-residencial/` e `/adequacao-it-41/`.
3. **Desligar o domínio no Lovable:** dentro do projeto antigo, remova `eletrix.mobi` e `www.eletrix.mobi` dos domínios.
4. **Verificar o domínio no GitHub (recomendado):** seu perfil → Settings → Pages → *Add a domain* → `eletrix.mobi`; crie na Hostinger o TXT indicado (`_github-pages-challenge-michelkhafif`). Impede que outra conta use o domínio.
5. **Google Analytics e Pixel da Meta, quando tiver os IDs:** no repositório, Settings → Secrets and variables → Actions → aba **Variables** → crie `NEXT_PUBLIC_GA4_ID` (formato `G-XXXXXXXXXX`) e/ou `NEXT_PUBLIC_META_PIXEL_ID` (só números). Depois, Actions → *Deploy no GitHub Pages* → *Run workflow*. No site, clique em **Aceitar todos** e confira a visita em *Tempo real*. Nada carrega antes do aceite.
6. Demais pendências (depoimentos reais, fotos, LinkedIn, encarregado de dados, revisão jurídica, teste em aparelhos reais): `REDESIGN-PENDENCIAS.md`.

## O que foi feito no lançamento

- Deploy da `main` passou a publicar a versão de produção, na raiz: indexável, com `sitemap.xml` (31 endereços), `robots.txt` liberado, canônicos, Open Graph e dados estruturados em `https://eletrix.mobi`. O workflow confere tudo isso (`scripts/qa/golive.mjs`) antes de publicar.
- Domínio personalizado configurado no GitHub Pages, certificado emitido (vence em 28/02/2027 e o GitHub renova sozinho) e **Enforce HTTPS** ligado.
- `www.eletrix.mobi` e `michelkhafif.github.io/site-eletrix/` redirecionam para `https://eletrix.mobi`.
- DNS: já estava trocado na Hostinger; nada foi alterado. Os registros de e-mail não foram tocados.
- Depoimentos provisórios ficaram fora do site oficial.

## Endereços do site anterior

| Antigo | Novo |
|---|---|
| `/estacao-de-recarga-veiculos-eletricos` | `/empresas/` |
| `/carregador-veicular-predios-corporativos`, `/eletroposto-tarifado`, `/carregadores-tarifados` | `/eletrix-hub/` |
| `/solucoes` | `/#solucoes` |
| `/portfolio` | `/#portfolio` |
| `/cases` e `/#cases` | `/#estacoes` |
| `/app` | `/#app` |
| `/eletrix5` | `/` |
| `/empreendimentos`, `/estacoes` | `/#estacoes` |
| `/#solutions`, `/#faq` | `/#solucoes`, `/#duvidas` |
| `/#media`, `/#partners`, `/#sobre` | `/imprensa/`, `/parceiros/`, `/sobre/` |

No GitHub Pages o redirecionamento é por *meta refresh* imediato, que o Google trata como permanente. Se um dia a hospedagem permitir 301, o arquivo `public/_redirects` já traz a lista.

## Publicar uma mudança

Todo push na `main` publica no site oficial (cerca de 2 minutos). Teste antes com `npm run build` e `node scripts/qa/serve.mjs 3001`. Um commit com `[skip ci]` na mensagem não publica.

## Como voltar atrás

- **Voltar a uma versão anterior do site novo:** `git revert` do commit com problema e push na `main`.
- **Voltar ao site antigo (Lovable):** na Hostinger, troque os registros `A` de `@` pelos antigos (`185.158.133.1`), apague os `AAAA`, aponte `www` com um `A` para o mesmo IP (no lugar do `CNAME`) e mantenha o projeto ativo no Lovable. Não mexa em MX, SPF, DKIM, DMARC, `dash` nem `mail`.

## Medição: o que é enviado quando houver IDs

| Evento (GA4) | Quando | Parâmetros | No Meta Pixel |
|---|---|---|---|
| `clique_whatsapp` | clique em um link do WhatsApp | `canal`, `pagina` | `Contact` |
| `clique_telefone` | clique em um telefone | `canal`, `pagina` | `Contact` |
| `clique_baixar_app` | "Baixe o App" e selos das lojas | `loja`, `pagina` | `ViewContent` |
| `envio_formulario` | formulário enviado com sucesso | `perfil`, `interesse`, `pagina` | `Lead` |

Nenhum evento leva nome, telefone, e-mail, endereço ou mensagem. Tudo começa negado (Consent Mode v2). Se mudar as categorias, suba `CONSENT_VERSION` em `src/lib/consent.ts`.
