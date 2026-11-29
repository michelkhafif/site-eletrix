# Rodada 4: relatório

Branch `rodada-4`, enviada ao GitHub. **Sem merge na `main` e sem publicação:** o site de teste continua com a rodada 3.

## Antes de publicar, decidir
1. O print "Lista de estações" do app mostra um ponto marcado como **"(Privado)"**, com o nome do edifício. Foi publicado como veio (o prompt manda não alterar os prints).
2. O print "Carteira" mostra valores e depósitos por **Pix**; o texto do site cita só cartão e saldo.
3. A faixa de parceiros sem nenhuma pausa não atende o critério **WCAG 2.2.2** para quem não ativa "reduzir movimento".
4. O **balão do WhatsApp** sempre visível passa por cima de conteúdo durante a rolagem.
5. Continuam da rodada 3: depoimentos provisórios, link do "orelhão", 11º estado e ativação do FormSubmit.

## Correções
| Item | Estado | Onde |
|---|---|---|
| A-1 Favicon e compartilhamento | Feito (16 e 32 px com símbolo simplificado) | `optimize-images.mjs`, `generate-og.mjs`, `seo.ts` |
| A-2 Vaga privativa + carregador | Feito | `VagaSection.tsx` (`/#vaga`) |
| A-3 Adequação à IT-41 | Feito | `It41Section.tsx` (`/#it-41`) |
| A-4 Destinos do menu | Feito | `data/destinations.ts` |
| A-5 Gaveta de 85% | Feito (em tablets, limitada a 27 rem) | `MobileMenu.tsx` |
| A-6 Faixa sem pausa | Feito; com movimento reduzido segue parada | `globals.css` |
| A-7 Ponta a ponta e logos 18% maiores | Feito | `LogoMarquee.tsx` |
| A-8 Balão sempre visível | Feito | `WhatsAppFloat.tsx` |
| A-9 Cobrinha contínua | Feito; 0 pixel de diferença nos quadros comparados | `HeroScene.tsx`, `LedRunner.tsx` |
| A-10 Números na primeira tela | Feito | `globals.css`, `home.tsx`, `Counter.tsx` |
| A-11 Subitens dos perfis | Feito | `HomeSections.tsx` |
| A-12 Foto do Morador | Feito | pipeline |
| A-13 Hub com títulos curtos e ícones azuis | Feito | `HomeSections.tsx` |
| A-14 Transição Hub → App | Feito (1024, 1280, 1440, 1920) | `globals.css` |
| A-15 Carrossel 3D do app | Feito | `AppCarousel.tsx` |
| A-16 Portfólio e carrossel de prédios | Feito | `Header.tsx`, `ProjectCarousel.tsx` |
| A-17 Foto menor no celular | Feito | `HomeSections.tsx` |
| A-18 Estadão sem o retrato | Feito | pipeline |
| A-19 Sobre | Feito; foto de abertura limitada a 1280 px | `sobre/page.tsx` |
| A-20 Fundos | Feito; quatro caminhos em `qa/rodada-4/fundos-*.jpg` | `globals.css` |
| A-21 Pré-seleções | Feito e testado | |
| A-22 Links e âncoras | Feito e testado | |

## Motion design
| Item | Estado |
|---|---|
| M-1 Referências | Feito, com limites (abaixo) |
| M-2 Auditoria | Feito (`MOTION-SYSTEM.md`) |
| M-3 Tokens | Feito (CSS e `lib/motion.ts`) |
| M-4 Aplicação | Feito: abertura do hero, profundidade (768 px ou mais), títulos e fotos, botões com mola e ímã, linha do síndico, mapa por região, IT-41, app, menu, fotos carregando, troca de página. **Não feito:** View Transitions nativa (ficou um dissolver) e transições de cor entre seções (descartadas) |
| M-5 Tecnologia | Feito: nenhuma biblioteca de animação, sem WebGL |
| M-6 Desempenho | **Parcial:** ver números |
| M-7 Acessibilidade | Feito, salvo o ponto 3 acima |
| M-8 Crítica com quadros | Feito (3 mudanças registradas) |

## Decisões criativas (alternativas em `REDESIGN-DECISOES.md`)
- **App:** "palco em arco", com a tela da frente reta e as laterais em perspectiva, fora de foco.
- **Fundos:** neutro quase branco com cartões marinho; nenhum azul-claro.
- **Vaga:** foto alta ao lado de três passos e do preço. **IT-41:** quatro fotos lado a lado; no celular, faixa que se arrasta.

## Referências da Parte M
Lidas em 28/11 por um agente auxiliar com a ferramenta de busca de páginas.
- **motionprompts.dev:** índice do catálogo; nenhum componente aberto.
- **animation-handbook:** a lista principal não carregou; só a página `/famous/`.
- **buildmotions.com:** catálogo; os prompts são pagos e não aparecem.
- **emilkowalski/skills:** README, duas folhas e duas skills (cerca de 20 não lidas).
- **gsap-skills:** README, core e performance (ScrollTrigger não lida).
- **vividsites:** só o README.

## Lighthouse na home (12.8.2, local, mediana de 7 execuções, alternando antes e depois)
| | Desempenho | Acessib. | Boas práticas | SEO | Primeira pintura | LCP | CLS | Bloqueio (TBT) |
|---|---|---|---|---|---|---|---|---|
| Celular, antes | 95 (91 a 95) | 100 | 100 | 69 | 1,67 s | 2,76 s | 0 | 97 ms |
| Celular, depois | 92 (90 a 95) | 100 | 100 | 69 | 1,66 s | 2,82 s | 0 | 180 ms |
| Desktop, antes | 100 | 100 | 100 | 69 | 0,42 s | 0,68 s | 0 | 0 ms |
| Desktop, depois | 100 | 100 | 100 | 69 | 0,41 s | 0,68 s | 0 | 6 ms |

- **SEO 69 nas duas** por causa do `noindex` do ambiente de teste.
- **Meta de não piorar: não cumprida por inteiro no celular.** O bloqueio subiu cerca de 80 ms e o desempenho caiu 3 pontos (as faixas se sobrepõem). O que resta é cálculo de estilo de uma home com mais peças. O LCP (2,76 → 2,82 s) está dentro da oscilação e segue acima da meta de 2,5 s, como antes.
- A primeira medição desta rodada foi pior (91, LCP 2,97 s, CLS 0,018, acessibilidade 97); as causas foram corrigidas.

## Peso de JavaScript e fluidez
- **+7 KB** transferidos na home no celular (138 → 145 KB), todos de código próprio; **0 KB de bibliotecas**. CSS: +3 KB.
- Processador 4× mais lento (`scripts/qa/fluidez.mjs`): quadro mediano de 18 ms em todos os movimentos; 95% dos quadros até 36 ms (54 ms ao abrir o menu no computador); há engasgos isolados na rolagem completa (pior quadro de 394 ms no celular).
- Resposta a cliques nessa simulação: de 112 a 336 ms numa rodada única. Abrir o menu Soluções, repetido 15 vezes: mediana de 200 ms (232 ms antes). **INP real não foi medido.**

## O que foi testado
- `images`, `data`, `og`, `build`, `build:pages`, build de produção (`golive.mjs`), `links:check`, `seo:check`, `typecheck` e `lint`: sem erros.
- `scripts/qa/rodada4.mjs`: na execução completa sobre o código final, 326 verificações passaram e 3 falharam por causa do próprio teste (ele não previa as bolinhas passivas no celular nem o carrossel que se posiciona ao se aproximar). Corrigidas as 3 checagens, os dois blocos passaram por inteiro (22 e 10 verificações). Sem erros de console ou de rede. Os testes antigos da rodada 3, que já não valiam, saíram.
- Cobrinha: 26 s sem intervalo sem luz em 1440 e 390 px; 18 quadros idênticos aos da versão anterior (no celular, com a foto na altura antiga).
- Capturas em 360, 390, 768, 1024, 1280, 1440 e 1920 px e sequências de quadros em `qa/rodada-4/`.

## O que não deu para validar
- Aparelhos reais, Safari, Firefox e leitor de tela: tudo foi no Edge, com emulação. A barra do navegador no celular foi simulada reduzindo a altura da janela.
- Gravação em vídeo: a cobrinha foi comparada por quadros.
- Como o WhatsApp e o LinkedIn exibem a miniatura (só depois de publicar).
- Envio real do formulário e destinos externos.
- Lighthouse das páginas internas não foi refeito.
