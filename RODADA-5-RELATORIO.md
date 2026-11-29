# Rodada 5: relatório

Merge na `main` e publicação no ambiente de teste em 29/11/2026, a pedido: https://michelkhafif.github.io/site-eletrix/ (noindex). O eletrix.mobi e o DNS não mudaram.

## Itens

| Item | Estado | O que mudou |
|---|---|---|
| B-1 Hero no celular | Feito | O texto desce até 62 px em telas altas; "clientes" fica logo acima do balão e o plugue aparece. Em 580 px de altura ou menos não desce. A foto não mudou |
| B-2 Topo cinza | Feito em emulação; **falta o iPhone real** | Tira opaca no topo, cabeçalho opaco no celular, fundos escuros, `viewport-fit=cover` |
| B-3 Menu "Operações" | Feito | Estações e Portfólio, no computador e na gaveta |
| B-4 Suporte | Feito | Fora do cabeçalho no computador; `/contato/` com grupos Comercial e Suporte; ícone de atendente no celular (não havia ícone de telefone ali) |
| B-5 Carrossel de prédios | Feito | 6 a 8 cartões em vez de 45, fotos quadradas leves, halos do mapa fora do SVG (causa maior da lentidão) |
| B-6.1 Correções | Feito | Linha dos síndicos suave; revelações mais tarde e mais longas |
| B-6.2 e 6.4 Cenas | Feito | Lista abaixo; 25 ideias avaliadas em `REDESIGN-IDEIAS.md` |
| B-6.3 Desempenho | **Parcial** | Nota do celular acima de 88; LCP cerca de 0,1 s pior (aceito) |
| B-7 Cookies, política, formulários, auditoria | Feito; depende de IDs, encarregado e revisão jurídica | Aviso com três botões iguais, Consent Mode v2, tabela de cookies, 404 nova, voltar ao topo, eventos de conversão |

## Animações novas

Três destaques (★).

| Seção | Cena |
|---|---|
| Hero | A foto se aproxima e escurece ao rolar |
| Parceiros | A faixa acelera com a rolagem |
| Qual é o seu caso? | Cartões chegam de alturas diferentes; fotos deslizam |
| Eletrix Hub | Traço de luz na foto; diferenciais acendem |
| ★ App | O iPhone sobe e a carga enche (anel no computador, barra no celular) |
| Vaga | O cabo vai do quadro à vaga e o plugue encaixa |
| Síndicos | A linha cresce com uma centelha; título carrega |
| IT-41 | As fotos saem de uma pilha (leque no celular) |
| ★ Estações | A rede sai de São Paulo, os pins caem, os números contam |
| Portfólio | Os prédios se levantam |
| Por que a Eletrix | Cortina na foto; pilares entram em sequência |
| Troca de operador | O cartão vira e os itens são marcados |
| Depoimentos | Marca-texto palavra por palavra |
| ★ Fechamento | O contato sobe como cartão e o símbolo se desenha |

Também: luz e inclinação com o mouse, resposta ao toque. Detalhes em `MOTION-SYSTEM.md`.

## Números

### Lighthouse, home no celular (local, mediana de 5)
| Medição | Desempenho antes → depois | LCP antes → depois | Bloqueio (TBT) antes → depois |
|---|---|---|---|
| Penúltima versão | 89 → 90 | 2,83 → 2,92 s | 259 → 239 ms |
| Com o pré-carregamento (depois retirado) | 92 → 94 | 2,83 → 2,90 s | 202 → 98 ms |

- Acessibilidade 100, boas práticas 100, CLS 0. SEO 69 pelo `noindex` do teste.
- A nota varia bastante nesta máquina (de 74 a 95 em execuções do mesmo código).
- **A versão publicada não foi medida de novo** e a mediana de 7 pedida não foi concluída: a medição final foi interrompida para publicar.
- Computador: 100 antes e depois, LCP 0,70 → 0,68 s (versão intermediária).

### JavaScript
- GSAP e as cenas: cerca de **45 KB comprimidos**, baixados só na primeira interação.
- Transferido na medição: 145 → 152 KB.

### Carrossel de prédios (processador 4× mais lento, medido logo após o B-5)
| | Celular antes → depois | Computador antes → depois |
|---|---|---|
| Quadros acima de 20 ms | 30% → 14% | 38% → 13% |
| Quadros perdidos | 10,5% → 0% | 11,3% → 7,1% |
| Cartões no HTML | 45 → 6 | 45 → 8 |
| Fotos baixadas | 608 → 264 KB | 204 → 136 KB |

### Rolagem da home inteira (medida antes dos últimos ajustes)
- **Velocidade normal:** igual ou melhor que antes; nenhuma tarefa longa no computador e uma, de 50 ms, no celular.
- **Processador 4× mais lento: pior que antes.** As tarefas longas passaram de 63 para 140 no celular e de 111 para 193 no computador. Os quadros perdidos na rolagem em si, no computador, não aumentaram. Houve ajustes depois, sem nova medição completa.

## Conferido
- Versão final: `rodada5.mjs` com 275 verificações e 0 falhas; topo no WebKit (51); consentimento com IDs falsos e terceiros interceptados (16); build de produção; lint, tipos, links e SEO.
- Site publicado: 31 páginas com resposta 200 e `noindex`; 112 verificações (hero, menu, contato, cookies) sem falhas; sem erros de console ou rede em 1440 e 390 px.
- Capturas em oito larguras e vídeos descendo e subindo em `qa/rodada-5/`. As folhas de quadros por cena ficaram completas só no computador.

## Conferir no iPhone real
1. A cor da área do relógio, no topo da página e ao rolar.
2. A altura da palavra "clientes" na primeira tela.
3. As cenas descendo e subindo, principalmente a do mapa.
4. Menu "Operações" na gaveta, aviso de cookies e popup de suporte.

## Não validado
Aparelhos reais, Safari e Firefox de computador, leitor de tela, envio real do formulário, GA4 e Pixel de verdade, teste de resultados avançados do Google.

Pendências em `REDESIGN-PENDENCIAS.md`.
