# Rodada 7: relatório

## D-1 Link da App Store
O "Baixe o App" no computador abre `https://apps.apple.com/br/app/eletrix/id6444454547`. O endereço passou a ficar em um só lugar (`src/config/site.ts`). No celular nada mudou.

## D-2 Menu do celular

### Causas (reproduzidas com toques reais)
1. **O menu esperava o site carregar.** O toque dado antes ficava anotado e a gaveta só abria no fim, no momento mais ocupado, sem movimento. No 3G isso leva de 2 a 7 segundos, e a pessoa toca de novo.
2. **Toque no instante em que o site "assumia" a página** era desfeito.
3. **Toque durante a troca de página** abria o menu e a página nova o fechava sozinha.
4. **Dedo que escorrega** alguns milímetros no botão era ignorado.

### Correção
O controle do menu virou um script próprio no topo de todas as páginas (`src/lib/menuScript.ts`), que funciona desde o primeiro quadro, sem depender do resto do site. A gaveta é desenhada fora da tela e só no quadro seguinte começa a deslizar. A largura (85%), o X, a fresta, o Esc, o arraste e o fechamento ao tocar em um link continuam.

### Antes e depois
As duas versões medidas intercaladas, 336 toques cada, rede "Fast 3G" e processador lento, iPhone (WebKit) e Android (Chromium) emulados. "Falhou" = o primeiro toque não abriu, fechou sozinho ou a gaveta levou mais de 1 segundo para aparecer.

| | Antes | Depois |
|---|---|---|
| Primeiro toque falhou | **87 (25,9%)** | **5 (1,5%)** |
| Não abriu ou fechou sozinho | **32** | **0** |
| Entrar direto na página, tocando no início (Android / iPhone) | 100% / 47% | 9% / 3% |
| Durante a troca de página (Android / iPhone) | 100% / 67% | 0% / 0% |
| Dedo escorregando (Android) | 75% | 0% |

As 5 falhas que restam são aberturas que levaram de 1 a 2 segundos com a página ainda carregando (o navegador estava ocupado); todas abriram com um toque só. Em uma primeira série, com o computador oscilando e outro critério de tempo, o "antes" deu 22,6%.

Animação: em algumas aberturas o medidor não captou quadro intermediário (13 depois, 19 antes, descontada uma falha do próprio medidor no cenário do dedo escorregando, corrigida e repetida com 16 de 16). Elas se concentram no WebKit de teste, que desenha sem placa de vídeo, e nos momentos de carregamento.

**Teste permanente** (`node scripts/qa/menu7.mjs todas`): as 31 páginas e a 404, nos dois aparelhos, um toque durante o carregamento e várias aberturas depois. Na passada completa: **256 toques, 0 falhas, todos com movimento.** Falha se qualquer abertura precisar de um segundo toque ou vier sem movimento (no WebKit de teste, quando o medidor perde os quadros, ele confere a própria transição criada pelo navegador).

## D-3 Painel de gestão
Na home, logo depois do app (`#painel`). Título: "Você acompanha tudo em um painel."

**Conceito escolhido: "abre, liga e mostra"** (seis avaliados em `REDESIGN-DECISOES.md`). O notebook sobe, a tampa abre, a tela acende; o mapa recebe os pins e o aviso "Recarga iniciada pelo app", que liga a seção à do app; rolando, o painel desliza por dentro da tela até os gráficos (que crescem) e a lista de estações (com os botões de relatório em destaque), enquanto os números saltam para fora em cartões. Subindo, tudo volta. Foi o que mais impressiona mostrando o produto de verdade, só com movimentos leves.

- **Telas recriadas** em HTML e SVG a partir das três capturas: nítidas em qualquer tela. Dados ilustrativos coerentes, sem nomes de clientes; usuário "Administração"; mapa desenhado, sem Google.
- **Celular:** tablet em pé com montagem própria das telas, trecho parado mais curto, destaques abaixo do aparelho.
- **Computador:** inclinação leve com o mouse e reflexo na tela.
- **Movimento reduzido ou celular deitado:** seção parada, completa; os quatro itens trocam a tela.
- Item "Veja o painel" no Eletrix Hub, "Painel de gestão" no menu Operações e botão "Quero esse painel no meu prédio" (contato com o Hub selecionado). O texto do item do Hub encurtou para "Em tempo real, sob solicitação."

## Testes (build de produção local)
| Teste | Resultado |
|---|---|
| Imagens, tipos, lint, build, `seo:check`, `links:check`, produção (`golive.mjs`) | sem erros |
| Painel (`painel7.mjs`): 320, 360, 390, 768, 1024, 1280, 1440 e 1920 px, WebKit, movimento reduzido, links | 254 verificações, 0 falhas |
| Menu em todas as páginas (`menu7.mjs todas`) | 256 toques, 0 falhas |
| Rodada 6 (`rodada6.mjs`) | 237 de 238 na primeira passada; a única falha (a foto do Hub chegava 1% incompleta, pelo link novo) foi corrigida e o bloco repetido: 32 de 32 |
| Rodada 5 (`rodada5.mjs`) | 243 de 246; as 3 falhas eram a contagem de itens do menu Operações (agora três). Bloco ajustado e repetido: 21 de 21 |

Capturas e gravações em `qa/rodada-7/`.

## Lighthouse (home no celular, local, versões alternadas)
| Mediana de 9 | Antes | Depois |
|---|---|---|
| Desempenho | 87 | **87** |
| LCP | 3,32 s | 3,32 s |
| Bloqueio (TBT) | 227 ms | 254 ms |
| CLS | 0 | 0 |
| Acessibilidade / Boas práticas / SEO | 100 / 100 / 100 | 100 / 100 / 100 |

A primeira versão da seção derrubava a nota (87 para 82). Corrigido deixando o interior dela fora do trabalho do navegador enquanto está longe da tela. A nota oscila muito neste computador (de 72 a 87 em execuções iguais).

## Conferir no celular real
1. Abrir https://eletrix.mobi/contato/ no 4G e tocar nos três traços **assim que o botão aparecer**: deve abrir de primeira, deslizando.
2. Navegar da home para outras páginas e abrir o menu várias vezes, inclusive logo depois de fechar.
3. Com o teclado aberto no formulário, tocar no menu.
4. Fechar pelo X, pela fresta, arrastando e tocando em um link.
5. No painel: rolar descendo e subindo, no Safari e no Chrome; ver se as letras do tablet estão legíveis e se o trecho parado tem a duração certa.

Não testado: iPhone e Android reais, Safari real (o WebKit do Playwright não é o Safari) e leitor de tela.

## Publicação
Publicado em 01/12/2026: `rodada-7` na `main` (commit 99628e1), deploy do GitHub Pages com sucesso (conferências de build, links e produção incluídas).

Conferido no site real:
- **App Store:** no computador, "Baixe o App" abre a loja do Brasil ("App Eletrix – App Store"). No celular continua o link da Coderbox.
- **Menu:** `menu7.mjs todas --no-ar https://eletrix.mobi`: 256 toques nas 31 páginas e na 404. **Todos abriram com um toque.** Duas aberturas no iPhone emulado levaram de 1,4 a 1,6 s (WebKit de teste, sem placa de vídeo) e em uma no Android o medidor não captou o movimento.
- **Painel:** `painel7.mjs https://eletrix.mobi`: 254 verificações, 0 falhas.
- `no-ar.mjs`: 21 verificações, 0 problemas.

**No ar em https://eletrix.mobi**
