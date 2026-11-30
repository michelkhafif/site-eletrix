# Rodada 6 (final): relatório

**No ar em https://eletrix.mobi** (30/11/2026). Falta você clicar no link de ativação do formulário em adm@eletrix5.com.br.

## Itens

| Item | Estado | O que foi feito e onde |
|---|---|---|
| C-1 Foto do Eletrix Hub | Feito | O traço agora avança e volta com a rolagem (o GSAP arredondava o valor e ele saltava; o símbolo do fechamento tinha o mesmo defeito). Camadas separadas para rolagem e mouse. `scenes-top.ts`, `HomeSections.tsx` |
| C-2 Tela de bloqueio no app | Feito | 3ª de 6 telas, barra de status limpa, texto alternativo pedido. `AppCarousel.tsx`, `optimize-images.mjs` |
| C-3 Menu do celular | Feito em emulação; **falta o aparelho real** | Reproduzido: toque antes de o JavaScript carregar se perdia. Agora fica anotado; proteção extra para o teclado do iPhone. `Header.tsx`, `layout.tsx`, `ContactForm.tsx` |
| C-4 "Qual é o seu caso?" | Feito | Fotos 17% mais baixas no celular, foto nova do síndico, enquadramento próprio para a do morador |
| C-5 Carrossel de prédios | Feito; foto do Pinheiros em baixa resolução | Código próprio: cartão central à frente, arraste com inércia, trackpad, laço, automático. `ProjectCarousel.tsx`, `depth.ts` |
| C-6 Descrições na gaveta | Feito | Nome em destaque e descrição embaixo; mega menu coerente |
| C-7 "g" de "vaga" | Feito | Inteiro em 7 larguras, no Chromium e no WebKit |
| C-8 Linha da IT-41 | Feito | Uma linha na altura da antiga segunda linha; título e botões 20,9 px abaixo; números e foto no mesmo lugar. Em 360 e 375 px a frase encolhe um pouco |
| C-9 Google | **O texto do C-9 não estava no arquivo** | Feito: verificação do Search Console mantida, nome do site, ícone de 192 px, redirecionamentos sem `noindex`, sitemap e robots |

## Revisão final
- "Estações em a região" (Campinas e Curitiba) e "em Rio de Janeiro" (Rio) corrigidos.
- Cinco endereços do site antigo sem destino ganharam redirecionamento.
- Formulário: se o envio falhar, os dados seguem preenchidos pelo WhatsApp ou por e-mail.
- Depoimentos provisórios fora do site oficial; frase "encarregado a ser indicado" substituída pelo canal de contato.
- Fluidez do carrossel novo corrigida antes de publicar (a primeira versão gastava o dobro por quadro com o processador 4× mais lento).
- Já no ar: `/#portfolio` e `/portfolio` paravam no mapa; na primeira visita pelo celular, o botão do WhatsApp cobria o link da IT-41. Os dois foram corrigidos e publicados.

## Testes (build de produção servido na raiz, antes da publicação)
- Rodada 6: **246 verificações, 0 falhas**. Rodada 5: **246 verificações, 0 falhas**. Sem erros de console ou rede.
- Depois das duas correções feitas com o site no ar, foram repetidos só os blocos afetados: C-8 (34, 0 falhas) e cookies, hero e acabamentos da rodada 5 (105, 0 falhas).
- Menu abre no primeiro toque nas 31 páginas e na 404 (WebKit com iPhone 13 e Chromium com Pixel 7).
- Consentimento com IDs falsos: 16 verificações, 0 falhas. Topo do iPhone no WebKit: sem falhas.
- Produção: canônicas, robots, sitemap, CNAME, Open Graph, dados estruturados e redirecionamentos conferidos.
- Com o prefixo do endereço de teste: imagens, build, tipos, lint, SEO e links sem erros.
- Capturas em oito larguras e gravações (home no celular e no computador, carrossel arrastado) em `qa/rodada-6/`.
- No meio da rodada, duas verificações da bateria antiga falharam uma vez, com o computador carregado, e não se repetiram.

## Desempenho (local, Lighthouse, home no celular, mediana de 5)
O computador estava ocupado e a nota de um mesmo código variou de 75 a 91. Por isso as medições foram alternadas com a versão da rodada 5.

| Medição lado a lado | Rodada 5 | Esta versão (produção) |
|---|---|---|
| Desempenho | 83 | **85** |
| LCP | 3,30 s | 3,30 s |
| Bloqueio (TBT) | 347 ms | 307 ms |

**A meta de 88 não foi confirmada nesta máquina** (a própria rodada 5, antes entre 90 e 94, ficou entre 81 e 90). Não há regressão de LCP. Acessibilidade 100, boas práticas 100, SEO 100, CLS 0.

### Carrossel de prédios (processador 4× mais lento / normal)
- Normal: 60 quadros por segundo, sem quadros perdidos, antes e depois.
- 4× mais lento, celular: quadro mediano de 18 ms antes e depois; nenhum perdido.
- 4× mais lento, computador: mediana de 18 ms na maioria das execuções (36 ms em uma), quadros perdidos de 10 a 15% contra 7 a 10% antes. O movimento agora é calculado quadro a quadro para acompanhar o gesto.

## Não testado
iPhone e Android reais, Safari real (o WebKit do Playwright não é o Safari), leitor de tela, GA4 e Pixel de verdade, teste de resultados avançados do Google.

## Publicação

**No ar em https://eletrix.mobi** (30/11/2026).

1. Teste: `rodada-6` na `main`, deploy com sucesso. **No ar em https://michelkhafif.github.io/site-eletrix/** conferido no celular e no computador (21 verificações, 0 problemas). Esse endereço agora redireciona para o domínio.
2. Lançamento: branch `go-live` na `main`, domínio personalizado no GitHub Pages, certificado emitido e **Enforce HTTPS** ligado. DNS conferido no 8.8.8.8 e no 1.1.1.1 (IPs do GitHub, `www` no CNAME, e-mail intacto); nada no DNS foi alterado.

### Conferido no ar
- `https://eletrix.mobi` com certificado válido; `www`, `http://` e o endereço antigo do GitHub redirecionam.
- Home, contato, serviços, artigo, Sobre, Parceiros, privacidade e 404, no celular e no computador: 21 verificações, 0 problemas.
- Bateria da rodada 6 contra o site real: **232 verificações, 0 falhas**, sem erros de console ou rede (as comparações com o "antes" do C-8 só rodam localmente).
- `robots.txt` liberado, `sitemap.xml` com 31 endereços, canônico no domínio, verificação do Search Console presente, endereços antigos redirecionando, nenhum script de medição.
- **Formulário:** envio real feito uma vez, com dados marcados como teste. O FormSubmit respondeu que o formulário **precisa de ativação**. Esse primeiro envio saiu com o endereço de destino errado; o destino correto é adm@eletrix5.com.br (corrigido em 30/11/2026, após o lançamento). O site mostrou as saídas por WhatsApp e e-mail com os dados preenchidos.

### Lighthouse no endereço real (neste computador)
| | Desempenho | LCP | TBT | CLS | Acessibilidade / Boas práticas / SEO |
|---|---|---|---|---|---|
| Computador (mediana de 5) | **100** | 0,63 s | 9 ms | 0 | 100 / 100 / 100 |
| Celular (mediana de 5, 1ª série) | **85** | 2,90 s | 401 ms | 0 | 100 / 100 / 100 |
| Celular (mediana de 5, 2ª série) | **86** | 2,93 s | 363 ms | 0 | 100 / 100 / 100 |

**Celular ficou 2 pontos abaixo da meta de 88** (as dez medições foram de 83 a 89). O LCP está no nível da rodada 5; a nota depende do bloqueio de processamento, que neste computador oscila muito. A consulta ao PageSpeed Insights do Google foi recusada por limite de uso. Vale medir em https://pagespeed.web.dev.

## O que falta
Ver `GO-LIVE.md` ("O que falta") e `REDESIGN-PENDENCIAS.md`. O primeiro: **clicar no link de ativação do formulário** na caixa adm@eletrix5.com.br.
