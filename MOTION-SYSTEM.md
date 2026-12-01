# Sistema de movimento da Eletrix

Rodada 5 (substitui a da rodada 4 onde houver diferença). Tokens em `src/app/globals.css` e `src/lib/motion.ts`; cenas ligadas à rolagem em `src/lib/scroll/`.

**Ideia central:** a energia desce pela página junto com a pessoa. Cada seção conta a própria história com um movimento ligado a ela (o cabo que se conecta, a rede que se acende, o app que carrega); descendo, a história avança; subindo, volta.

## 1. A regra da rolagem

- A rolagem é sempre livre e natural. Nada de prender ou acelerar a rolagem. Nenhuma seção fica parada, com uma exceção (rodada 7): o **painel de gestão**, grudado por `position: sticky` em um trecho curto.
- O HTML nasce no **estado final**. Só a cena, ao ser montada, cria o estado inicial. Sem JavaScript ou com movimento reduzido, tudo aparece completo.
- Uma cena só é montada com o seu elemento **fora da tela** (em um intervalo livre do navegador ou quando ele se aproxima): nada salta diante da pessoa.
- Todos os itens de uma sequência nascem juntos no estado inicial (`scrub.ts`). Sem isso, o GSAP aplica o estado de cada item só na vez dele.
- O progresso acompanha a rolagem nos dois sentidos, com suavização curta (`scrub` de 0,5 a 0,8 s: segue o dedo com um atraso macio).
- Cada cena **termina com o conteúdo bem à vista**, inclusive para quem chega pelo menu.
- Só se movem `transform`, `opacity`, `clip-path` e `stroke-dashoffset`. Contadores trocam apenas o texto, em um espaço já reservado.
- Texto nunca fica ilegível: o piso de opacidade é 0,3 em títulos grandes e 0,42 nos demais; legendas da IT-41 só aparecem quando os cartões já se separaram.
- Celular pensado à parte: distâncias menores, sem parallax em texto, sem inclinação 3D.

## 2. Cenas (home)

"topo 94% → topo 38%" quer dizer: começa quando o topo do elemento está a 94% da altura da janela e termina quando chega a 38%.

| Seção | Cena | Computador | Celular | Suavização |
|---|---|---|---|---|
| Hero | foto se aproxima (1 → 1,08) e escurece; texto sobe mais depressa e esmaece até 0,45 | rolagem de 0 a uma tela | só foto e escurecimento | direta (CSS) ou 0,5 |
| Parceiros | a faixa ganha velocidade com a rolagem e volta ao ritmo | igual | igual | — |
| Qual é o seu caso? | cartões de alturas diferentes se alinham; fotos deslizam na moldura | grade 94% → 38% | cada cartão 96% → 56%, de lados alternados | 0,8 / 0,5 |
| Eletrix Hub | traço de luz contorna a foto; seis diferenciais acendem; foto desliza | foto 84% → centro 42%; lista 92% → base 72% | foto → centro 46%; lista → base 74% | 0,8 / 0,6 |
| **App** ★ | iPhone sobe do Hub; anel de carga enche, percentual conta, passos acendem; carga completa solta uma onda | sobe 92% → 24%; carga 62% → 6% | sobe 92% → 40%; barra 94% → 34% | 0,8 |
| **Painel** ★ (rodada 7) | notebook sobe e abre, a tela liga, pins e aviso entram; o painel rola por dentro até gráficos (barras crescem) e estações; destaques saltam da tela com contagem | abre 60% → topo; trecho parado de 180 telas-% | tablet sobe; abre 72% → topo; trecho de 130 | 0,5 (peças por transição curta) |
| Vaga | cabo desce do quadro à vaga, acende as etapas, o plugue encaixa; a foto clareia | lista 82% → base 84% (foto junto) | cabo igual; foto 86% → centro 52% | 0,8 |
| Síndicos (título) | palavras carregam | 88% → 46% | igual | 0,5 |
| Síndicos | a linha cresce com uma centelha; cada etapa liga número e ícone | 86% → 48% | 76% → base 62% | 0,8 |
| IT-41 | pilha de fotos se espalha; legendas depois | 94% → 48% | a primeira se ergue, as outras entram pela direita (94% → 50%) | 0,8 / 0,6 |
| **Estações** ★ | divisas se desenham, mapa aparece, rede sai de São Paulo, pins caem, selos acendem; números contam com a frase | mapa 94% → centro 69%; frase 94% → 56% | mapa → centro 66% | 0,8 / 0,6 |
| Prédios | a fileira se levanta (rotação em perspectiva) | 94% → 34% | 94% → 46%, menor | 0,8 |
| Por que a Eletrix | cortina abre a foto; a menor entra de lado; pilares sobem com marcador | foto 88% → centro 50%; pilares 94% → 64% | foto → centro 56% | 0,7 / 0,6 |
| Troca de operador | título carrega; cartão vira; itens marcados | 86% → 30% | cartão sobe, 96% → 54% | 0,6 |
| Depoimentos | marca-texto palavra por palavra | trecho 82% → base 48% | igual | 0,5 |
| **Fechamento** ★ | contato sobe como cartão; o símbolo se desenha na borda e acende | cartão: entrada → 46%; símbolo 82% → 18% | igual | 0,6 / 0,8 |

Cursor (só com mouse): luz azul nos cartões escuros (`data-spot`); inclinação do iPhone (±7°) e da foto do Hub (±4°) (`data-tilt`). Toque: cartões dos casos encolhem de leve ao toque. Página 404: plugue que se aproxima da tomada.

## 3. Durações e curvas (o que acontece no tempo, não na rolagem)

| Token | Rodada 4 | Rodada 5 | Uso |
|---|---|---|---|
| `--dur-micro` | 150 ms | 150 ms | cor, borda, pressionar |
| `--dur-ui` / saída | 260 / 200 ms | iguais | menus, gaveta, accordion |
| `--dur-reveal` (título) | 750 ms | **1050 ms** | revelação por máscara |
| foto por recorte | 820 / 1100 ms | **1150 / 1500 ms** | |
| lista em sequência | 520 / 620 ms, passo 80 | **700 / 860 ms, passo 120** | |
| números do hero | 1500 ms | **2200 ms** | |
| disparo das revelações | topo a 90% | **topo a 82%** | |

Curvas: `--ease-out` (entradas), `--ease-in-out` (o que atravessa sozinho), `--ease-sheet` (resposta a gesto), `--ease-spring` (peças físicas). Nas cenas: `power1/power2.out` para chegadas, linear para traços e cargas.

Revelações no tempo (`data-reveal`) continuam só onde não há cena: títulos do Hub, App, Vaga, IT-41, Estações e "Por que a Eletrix".

## 4. Movimento reduzido (`prefers-reduced-motion: reduce`)

| Efeito | Comportamento |
|---|---|
| Todas as cenas de rolagem | o GSAP nem é baixado; estado final (anel em 100%, mapa completo, linhas desenhadas) |
| Parallax em CSS | não é aplicado |
| Cobrinha e faixa de parceiros | regras que já valiam (apagada; parada e arrastável) |
| Halos do mapa | ocultos; pins parados |
| Carrosséis | não andam sozinhos |
| 404, aviso de cookies, menus | sem animação |

## 5. Tecnologia e custo

- **GSAP 3 + ScrollTrigger** (licença gratuita), em um pedaço separado baixado **depois** da primeira pintura: na primeira interação ou 1,8 s após o carregamento. Nada no caminho do hero. Cerca de 45 KB comprimidos.
- **CSS `animation-timeline`** para o parallax puro (hero, fotos dos casos, foto do Hub) onde o navegador permite; nos demais, o GSAP faz o mesmo. Distâncias em px: com porcentagem o navegador recalcula estilo a cada quadro.
- Camadas no compositor (`will-change`) só na cena que está na tela (`data-near`). Peças miúdas (palavras, marca-texto) são redesenhadas no lugar: dezenas de camadas custavam mais que a pintura.
- Anel de carga: duas metades que giram (sem redesenhar). Cortina: duas folhas que deslizam. Linhas da rede: um círculo que cresce a partir de São Paulo. Linha dos síndicos: escala, em vez de `stroke-dashoffset` em SVG (a causa principal do engasgo da rodada 4, junto com a falta de suavização).
- Halos do mapa: três camadas animadas só com opacidade. Dentro do SVG, eles redesenhavam o mapa a cada quadro e travavam o carrossel de prédios.
- Cabeçalho sem desfoque no computador: o desfoque era refeito a cada quadro das cenas por baixo.

## 6. Referências da rodada 4

Lidas em 28/11/2026 (ver o histórico deste arquivo): motionprompts.dev, animation-handbook, buildmotions.com, emilkowalski/skills, gsap-skills, vividsites. Nesta rodada não houve nova leitura de referências de movimento; o estudo novo foi o comportamento do Safari do iOS 26 no topo da tela (B-2).
