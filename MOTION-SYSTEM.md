# Sistema de movimento da Eletrix

Rodada 4. Tokens em `src/app/globals.css` (bloco "Sistema de movimento") e `src/lib/motion.ts`.

**Ideia central:** o movimento da Eletrix é **energia que chega e assenta**. Uma peça entra rápido, desacelera e para. Há um único elemento que nunca para por conta própria na primeira tela (a luz do hero). Cada seção tem no máximo uma cena; o resto responde a um gesto.

## 1. Auditoria (antes desta rodada)

| Onde | O que existia | Oportunidade | Prioridade | Resultado |
|---|---|---|---|---|
| Hero | Cobrinha de LED, contagem dos números | Remover a pausa da luz; entrada orquestrada; profundidade ao rolar | Alta | Feito |
| App | iPhone parado | Carrossel em profundidade (peça central) | Alta | Feito |
| Prédios | Carrossel com engasgo, barra de progresso | Transição fluida, controles claros | Alta | Feito |
| Menu do celular | Abria sem transição, tela cheia | Gaveta com mola | Alta | Feito |
| Etapas do síndico | Linha estática | Desenhar conforme a rolagem | Alta | Feito |
| Seção IT-41 (nova) | — | Contar os quatro itens em sequência | Média | Feito |
| Mapa | Halos pulsando | Pins chegando por região | Média | Feito |
| Títulos e fotos | Nenhuma entrada | Máscara no título, recorte na foto, sequência nas listas, só onde ajudam | Média | Feito |
| Mega menu | Aparecia de uma vez | Painel e colunas em defasagem curta; item ativo por seção | Média | Feito |
| Botões | Troca de cor | Pressionar com mola; ímã sutil nos principais | Polimento | Feito |
| Cartões de perfil | Nenhum | Elevar e aproximar a foto, só com mouse | Polimento | Feito |
| Fotos carregando | Buraco até chegar | Cor predominante e dissolver | Polimento | Feito |
| Troca de página | Corte seco | Dissolver curto | Polimento | Feito (ver 6) |
| Perguntas (accordion) | Abria de uma vez | Altura animada onde o navegador permite | Polimento | Feito |

**O que de propósito não se move:** texto corrido; formulários (nada se desloca enquanto a pessoa digita); preços; tabelas; rodapé; páginas de guia, termos e privacidade; cartões de imprensa e depoimentos; o balão do WhatsApp depois de entrar; ações feitas pelo teclado não ganham atraso.

## 2. Durações

| Token | Valor | Uso |
|---|---|---|
| `--dur-micro` | 150 ms | cor, borda, pressionar (90 ms no toque) |
| `--dur-ui-exit` | 200 ms | saídas e o painel do menu |
| `--dur-ui` | 260 ms | saída da gaveta, accordion, véus |
| entrada da gaveta | 520 ms | com mola |
| `--dur-reveal` | 750 ms | títulos (fotos 900 ms, escala 1100 ms) |
| trilho de prédios | 900 ms automático, 640 ms manual | |
| palco do app | 900 ms mola, 520 ms opacidade | |
| abertura do hero | título por máscara em 900 ms; botões, link e números a partir de 300 ms (90 ms entre eles) | uma vez |
| `--stagger` | 80 ms | itens de uma lista |

## 3. Curvas

| Nome | Curva | Quando |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | tudo que entra |
| `--ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | o que atravessa a tela sozinho (prédios no automático, recorte de foto) |
| `--ease-sheet` | `cubic-bezier(0.32, 0.72, 0, 1)` | resposta a um gesto (prédios no manual) |
| `--ease-spring` | `linear(...)` com menos de 2% de ultrapassagem; recua para `--ease-sheet` | peças "físicas": gaveta, telas do app, botões, bolinhas, nós das etapas |

Saída da gaveta: `cubic-bezier(0.4, 0, 0.7, 0.2)` (acelera para fora e é mais curta que a entrada).

## 4. Coreografia por seção

| Seção | Cena | Como |
|---|---|---|
| Hero | título (sobe de trás de uma máscara) → botões → link → números; luz contínua; de 768 px para cima, a foto desce 44 px nos primeiros 720 px | CSS; `animation-timeline: scroll()` onde houver |
| Parceiros | faixa de ponta a ponta, sem pausa | CSS |
| Qual é o seu caso? | três cartões em sequência; elevação no hover | revelação `seq` + CSS |
| Eletrix Hub | título, foto por recorte, seis itens em sequência | revelações |
| App | telas recolhidas se abrem; troca a cada 3 s | `AppCarousel` (transform/opacity) |
| Vaga | foto por recorte, três passos em sequência | revelações |
| Síndicos | a linha se desenha e acende cada etapa | `JourneyTrack`: SVG `stroke-dashoffset` ligado à rolagem |
| IT-41 | quatro itens, um de cada vez | revelação `seq` |
| Estações | pins caem Norte → Nordeste → Centro-Oeste → Sudeste → Sul; halos | CSS dentro do SVG |
| Prédios | passagem contínua e controles | `ProjectCarousel` |
| Por que a Eletrix | foto por recorte, três pilares em sequência | revelações |
| Demais | nada entra animado | contenção |

Regra de direção: títulos sobem (vêm de baixo, como o resto da leitura); fotos se abrem do centro para as bordas; a gaveta vem do lado do botão que a abriu; o painel do menu desce do cabeçalho.

## 4.1 Crítica com quadros (M-8)

Quadros em `qa/rodada-4/rolagem-*.jpg`, `app-quadros-*.jpg` e `cobrinha-emenda-*.jpg`, vistos em sequência.

| O que se viu | Mudança |
|---|---|
| As fotos entravam abrindo de cima para baixo: no meio do caminho sobrava uma tira fina com um vazio grande embaixo, parecendo falha de carregamento | Passaram a abrir do centro para as bordas, com opacidade, em 820 ms |
| A quarta etapa do síndico só acendia com a seção já saindo de cena | A linha completa mais cedo |
| O mapa aparecia um instante depois da área dele | Entra assim que 8% da figura está na tela |

O ritmo ficou assim: uma cena por seção, nenhuma sequência repetindo o mesmo "sobe e aparece", e metade das seções (parceiros, prédios, troca de operador, depoimentos, imprensa, dúvidas, contato) sem entrada nenhuma.

## 5. Movimento reduzido (`prefers-reduced-motion: reduce`)

| Efeito | Comportamento |
|---|---|
| Abertura do hero, profundidade | desligadas, estado final |
| Cobrinha do hero | apagada (regra que já valia) |
| Faixa de parceiros | parada, arrastável (regra que já valia); em `/parceiros/`, grade |
| Contagem | número final direto |
| Revelações, linha do síndico, fotos dissolvendo, ímã | não são ativados |
| Mapa | arquivo sem animação |
| Carrossel do app | não anda sozinho; troca manual com dissolver de 0,3 s |
| Carrossel de prédios | não anda sozinho; troca instantânea |
| Menu, gaveta, botões, accordion | instantâneos |

**Sem JavaScript** nada fica escondido: as revelações só escondem o que o próprio script acabou de marcar; o mapa tem versão parada em `<noscript>`.

## 6. Tecnologia e custo

- **Nenhuma biblioteca de animação.** CSS faz entradas, mola (`linear()`), parallax ligado à rolagem e pins; o resto são observadores pequenos escritos no projeto. GSAP e Motion foram avaliados: a única cena ligada à rolagem (a linha) cabe em cerca de 40 linhas, e as interações (gaveta, carrosséis) são poucas e específicas. Instalar qualquer uma acrescentaria dezenas de KB para pouco uso.
- Só `transform`, `opacity`, `translate`, `scale`, `clip-path` e `stroke-dashoffset`. No carregamento, apenas `translate` e `opacity` (um `clip-path` animado no título custava cerca de meio segundo de cálculo de estilo no celular simulado).
- Carrosséis param fora da tela, com a aba escondida e durante o arraste.
- **Transição de página:** a View Transitions API nativa não cobre a navegação do App Router sem recursos experimentais do React. Ficou um dissolver de 320 ms no conteúdo, só em trocas internas (nunca na primeira abertura).
- **WebGL / Three.js:** não usado. Nenhuma ideia avaliada justificava o custo no celular.

## 7. Referências lidas (28/11/2026)

A leitura foi feita por um agente auxiliar com a ferramenta de busca de páginas; o que está aqui é o que ele conseguiu abrir.

| Referência | O que abriu | Aproveitado | Descartado e por quê |
|---|---|---|---|
| motionprompts.dev/component | O índice do catálogo (cerca de 40 mil caracteres literais, o resto resumido). Nenhuma página de componente. | Revelação por recorte, desenho de SVG, narrativa com a rolagem | Cenas fixadas por várias telas, WebGL, física, 3D, rolagem sequestrada: chamativo demais e pesado |
| matinmonshizadeh.github.io/animation-handbook | A página inicial é só um buscador; a lista não carregou. `/famous/` abriu inteira. | Faixas de tempo (hover ~0,2 s, menu ~0,5 s), pausar fora da tela, saída mais rápida que a entrada, sempre ter versão parada | Faixa de luz em WebGL, gotas líquidas, formas orgânicas, grão animado |
| buildmotions.com/prompts | O catálogo. Os textos dos prompts são pagos e não aparecem. | Nada com número; só conferir no celular | Estilos cinematográficos e lúdicos |
| github.com/emilkowalski/skills | README, as duas folhas de consulta e duas skills (`emil-design-eng`, `animation-performance`). Cerca de 20 outras não foram lidas. | Curva `cubic-bezier(0.23, 1, 0.32, 1)`; botões com `scale(0.97)`; saída mais rápida; defasagem de 30 a 80 ms; hover só com `(hover: hover) and (pointer: fine)`; nunca `transition: all`; nunca partir de `scale(0)`; menos movimento = sem deslocamento | Exemplos com Motion/WAAPI (acrescentam JavaScript). A regra de interface abaixo de 300 ms foi seguida em menus e saídas; entradas de seção e gaveta são mais longas de propósito |
| github.com/greensock/gsap-skills | README, `gsap-core` e `gsap-performance`. As skills de ScrollTrigger e React não foram lidas. | Só transform e opacidade, `will-change` com parcimônia, parar o que está fora da tela | O GSAP em si |
| github.com/Vivvidai/vividsites | Só o README e a lista da raiz. | Conferir em 390 px | Sites em WebGL/Three.js |
