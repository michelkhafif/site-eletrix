# PROMPT — RODADA 5: AJUSTES DO HERO, MENU "OPERAÇÕES", SUPORTE, VELOCIDADE E ANIMAÇÕES COM A ROLAGEM

> Execução longa e autônoma. **Leia este arquivo inteiro antes de tocar em qualquer arquivo.**
> Idioma do site, dos commits e dos relatórios: português do Brasil.
> A rodada 4 está no ar e o Michel gostou. Agora são ajustes pontuais (B-1 a B-5) e uma rodada forte de **animações ligadas à rolagem** (B-6). **Não quebre o que está bom.**

---

## 0. COMO TRABALHAR

### 0.1 Vá até o fim
- **Não pare e não faça perguntas.** Na dúvida, escolha o que deixa o site melhor, registre em `REDESIGN-DECISOES.md` e siga.
- **Tempo não é problema:** o Michel quer que você use o máximo de raciocínio e de esforço, principalmente no B-6 (animações). Prefira pensar mais e entregar cenas excelentes.
- Só termine quando **B-1 a B-6** estiverem feitos (ou registrados como pendência real, com motivo) e a validação da seção 3 tiver rodado.
- Travou 3 vezes no mesmo ponto? Registre em `REDESIGN-PENDENCIAS.md`, siga e volte no fim.
- Lista de tarefas com um item por correção.

### 0.2 Pense de verdade
- Antes de cada item, **pense a fundo (ultrathink)**: intenção do Michel, 2–3 caminhos, o melhor.
- Itens com 💡: registre no mínimo 2 alternativas em `REDESIGN-DECISOES.md`, escolha e justifique.
- Depois de cada item: **abra no navegador, tire screenshot (celular e computador), critique e corrija** até ficar impecável.

### 0.3 Contexto que continua valendo
- Leia antes: `CLAUDE.md`, `PROMPT-REDESIGN-SITE-ELETRIX.md`, `PROMPT-RODADA-3.md`, `PROMPT-RODADA-4.md`, `MOTION-SYSTEM.md`, `REDESIGN-DECISOES.md`, `REDESIGN-PENDENCIAS.md`, `RODADA-4-RELATORIO.md`.
- Tudo dos prompts anteriores continua valendo (texto, acessibilidade, `prefers-reduced-motion`, desempenho, mobile e desktop pensados separadamente, anti-padrões de IA, contatos, pré-seleção no `/contato/`, regras da faixa de parceiros e da cobrinha). **Onde este prompt contradiz os anteriores, vale este.**
- **Materiais:** `_materiais/rodada-5/` tem dois prints do celular **marcados à mão pelo Michel** (veja os dois antes de começar B-1 e B-2).

### 0.4 Git
1. `git status`, `git pull`, crie a branch `rodada-5` a partir da `main`.
2. Commits pequenos, um por item (ex.: `B-3: menu Operações com Estações e Portfólio`).
3. Ao final: `git push -u origin rodada-5`. **Não faça merge na `main` e não publique.** O Michel aprova antes.
4. Nunca `push --force`, nunca reescrever histórico.

---

## 1. MATERIAIS (`_materiais/rodada-5/`)

| Arquivo | O que mostra |
|---|---|
| `01_hero-celular_altura-dos-numeros_MARCADO.png` | Hero no iPhone. Marca **1** = altura atual da palavra "clientes". Marca **2** (traço vermelho, logo acima do balão do WhatsApp) = altura onde a palavra "clientes" deve ficar. |
| `02_topo-celular-cinza_MARCADO.png` | Topo do iPhone no Safari: a faixa da barra de status (hora, sinal, bateria) está **cinza**, destoando do hero escuro. |

---

## 2. CORREÇÕES (B-1 a B-6)

### B-1. Hero no celular: descer o bloco de texto
- **Só no celular.** Desça **o bloco inteiro** do hero (título, os dois botões, o link da IT-41 e os números) para que a palavra **"clientes"** fique na **altura da marca 2** do print, isto é, logo acima de onde fica o balão do WhatsApp. No print do iPhone, isso dá cerca de **55–65 px CSS a mais** que hoje. Confira medindo no print.
- Objetivo do Michel (é estratégia dele, siga como pedido): com o texto mais baixo, **aparece mais do plugue no carregador** da foto, que hoje fica escondido atrás do título.
- **Não mexa na foto**: mesmo recorte, mesmo `object-position`, mesmo tamanho. O enquadramento atual está ótimo. Mude só a posição do bloco de texto (e, se necessário, a altura do hero para o bloco caber sem encostar).
- Depois do ajuste, a faixa de parceiros continua aparecendo um pouco no fim da primeira tela, convidando a rolar.
- Teste em 375×667, 390×844, 393×852, 412×915 e 430×932, com a barra do Safari/Chrome visível. Em telas baixas (667 px de altura ou menos), priorize que os números apareçam: se não couber, desça menos e registre.
- A cobrinha de LED continua sobre os mesmos contornos (ela acompanha a foto, que não muda). Confira.

### B-2. Topo do celular cinza
- No iPhone (Safari), a área da barra de status em cima do site aparece **cinza**. Deve ficar **na cor escura do hero/header**, contínua com o site, bonita.
- Caminhos para investigar e combinar:
  - `<meta name="theme-color">` com a cor escura do header (e variações por `media="(prefers-color-scheme: …)"` se fizer sentido). Hoje provavelmente está ausente, cinza ou claro.
  - `viewport-fit=cover` no `<meta name="viewport">` + `env(safe-area-inset-top)` no header, para o fundo escuro do topo ocupar a área da barra de status sem esconder conteúdo.
  - Cor de fundo do `html`/`body` (o Safari usa essa cor no "overscroll" e em algumas barras).
  - Header fixo: fundo sólido ou com desfoque escuro, sem transparência que deixe ver cinza.
- Confira também: ao rolar para seções claras, o topo não pode ficar com uma faixa de cor errada. Escolha o comportamento mais elegante (ex.: theme-color acompanhando o header) e registre.
- Valide com emulação de iPhone no Playwright (WebKit) e registre em `RODADA-5-RELATORIO.md` que **o teste em iPhone real precisa ser feito pelo Michel** (a cor da barra do Safari não aparece fielmente em emulação).

### B-3. Menu: "Operações" com Estações e Portfólio
- **No menu principal**, tire os itens **"Estações"** e **"Portfólio"** soltos.
- Crie o item **"Operações"** com uma **setinha** (mesmo padrão visual do "Soluções ▾"). Ao clicar (e ao passar o mouse no computador, se o "Soluções" funciona assim), abre um menu pequeno embaixo com:
  - **Estações** → a seção do mapa na home (âncora que já existe)
  - **Portfólio** → o carrossel de prédios na home (âncora que já existe)
- Menu acessível: `aria-expanded`, abre/fecha por teclado (Enter/Espaço/Esc), fecha ao clicar fora e ao escolher um item. Animação curta, coerente com o "Soluções".
- **Menu do celular (gaveta):** "Operações" como grupo (accordion ou título com os dois itens embaixo), no mesmo padrão do "Soluções".
- Com um item a menos no menu do computador, revise o espaçamento entre 1024 e 1440 px (pode devolver ícones que tinham sido escondidos por falta de espaço, se ficar melhor).
- O item ativo no menu (que acende conforme a seção na tela) deve acender "Operações" quando a pessoa estiver no mapa ou no portfólio.

### B-4. Suporte: menu do computador e página "Fale com a Eletrix"
1. **Só no computador:** tire o botão **"Suporte"** do menu do topo. No celular, a gaveta continua com o Suporte como está.
2. **Página `/contato/` (Fale com a Eletrix), nos dois tamanhos:** inclua o **suporte** junto dos contatos:
   - Telefone de suporte: **0800 444 1044** (24 horas)
   - WhatsApp de suporte: **+55 11 91955-2120** (das 8h às 20h)
3. **No celular, mexa pouco:** troque o ícone de **telefone** ("ligar para o suporte") por um **ícone de suporte/atendimento** (ex.: fone com microfone/headset). Ao tocar, abre o **popup de suporte que já existe**, com as duas opções: **WhatsApp** ou **Ligar**.
4. **No computador:** coloque um ícone/contato a mais e **separe em dois grupos**:
   - **Comercial:** WhatsApp comercial (+55 11 96575-5730) e e-mail.
   - **Suporte:** telefone 0800 444 1044 e WhatsApp de suporte +55 11 91955-2120.
   - Os dois grupos com títulos curtos e o mesmo estilo compacto dos contatos atuais. A diferença entre comercial e suporte tem que ficar clara à primeira vista.
- O rodapé e o popup de suporte continuam funcionando como hoje.

### B-5. Carrossel de prédios ("alguns endereços da rede") lento
- O Michel sente essa parte lenta. **Meça antes** (Performance do DevTools/Playwright com CPU 4× mais lenta, no celular e no computador): quadros por segundo durante a troca, tarefas longas, decodificação de imagem, número de cartões no DOM, peso das fotos.
- Causas prováveis para investigar: muitos cartões duplicados para o loop infinito (a rodada 4 citou 45 cartões), fotos grandes demais para o tamanho exibido, decodificação no meio da animação, sombras/filtros caros em cada cartão, layout recalculado a cada passo, imagens sem `width/height`.
- Soluções a considerar: reduzir as cópias do loop (loop com reaproveitamento de poucos cartões), `srcset/sizes` justos para o tamanho real do cartão, AVIF/WebP mais leves, `decoding="async"` e pré-decodificação (`img.decode()`) do próximo cartão antes da troca, `content-visibility: auto` na seção, `contain: layout paint` no trilho, animar só `transform`, `will-change` apenas durante a transição, carregar as fotos só quando a seção se aproxima da tela.
- **Meça depois** e registre os números antes/depois no relatório. A troca precisa ficar fluida (alvo de 60 fps) e a seção não pode travar a rolagem da página.

### B-6. Mais animações, e melhores, ligadas à rolagem 💡 (a parte principal desta rodada)
O que o Michel disse:
- Quer **mais animações**, que melhorem a visualização e a interação, **com detalhe no computador e no celular**.
- **O site não precisa ser tão sério.** Pode ousar mais do que na rodada 4, desde que fique bonito e bem feito.
- Algumas animações **acontecem antes de ele chegar na seção** (ele desce e a animação já passou) ou são **rápidas demais**.
- Ele **adora animações que acompanham a rolagem**: descendo, a animação avança; **subindo um pouco, ela volta**. Gostou disso na seção **"Para síndicos e gestores: medir, preparar, controlar e regularizar"**, mas sentiu **um pouco de trava** ali.
- Quer **esse estilo em outros lugares**, bem aplicado, e quer que você **tenha ideias melhores** de animação.

#### B-6.1 Primeiro corrija o que já existe
- **Linha dos síndicos travando:** descubra a causa (cálculo de layout no evento de scroll, atualização sem `requestAnimationFrame`, `stroke-dashoffset` num caminho muito longo, falta de suavização) e deixe a animação **perfeitamente fluida**, com uma leve suavização (o desenho "segue" a rolagem com um pequeno atraso macio, sem ficar grudado nem atrasado demais).
- **Animações disparando cedo demais:** revise os pontos de disparo. Uma revelação deve começar quando o elemento já está claramente entrando na tela (ex.: quando o topo chega a ~80–85% da altura da janela), não antes de a pessoa chegar.
- **Animações rápidas demais:** revise as durações do `MOTION-SYSTEM.md`. Revelações de seção podem ser mais longas e mais perceptíveis. Microinterações continuam rápidas.

#### B-6.2 Animações ligadas à rolagem (avançam descendo, voltam subindo)
- **Biblioteca liberada:** para esse tipo de animação, use **GSAP + ScrollTrigger** com `scrub` (ex.: `scrub: 0.6` a `1` para suavizar). Como a rodada 4 não instalou biblioteca, agora há motivo claro. Carregue o GSAP **sob demanda**, depois da primeira pintura (import dinâmico quando a primeira seção animada se aproxima), **nunca no caminho do hero**. Alternativa: CSS `animation-timeline: view()` onde o suporte e o efeito permitirem, com o GSAP como reforço. Escolha e registre.
- **Proponha no mínimo 8 ideias** em `REDESIGN-DECISOES.md` (com onde, como e por quê) e **implemente as melhores (pelo menos 6)**, cobrindo várias seções da home. Ideias para avaliar:
  - **Hero → parceiros:** ao rolar, a foto do hero aproxima levemente (zoom 1 → 1,08) e escurece, enquanto o título sobe um pouco mais rápido que a foto (parallax). Volta ao subir.
  - **Números do hero:** a contagem acompanha a rolagem (ou acontece quando eles estão de fato na tela) em vez de terminar antes de a pessoa ver.
  - **"Qual é o seu caso?":** os três cartões chegam de alturas diferentes e se alinham conforme a rolagem; a foto de cada cartão faz um leve parallax dentro da moldura.
  - **Eletrix Hub:** os seis diferenciais entram um a um ligados à rolagem; a foto dos orelhões com parallax; um traço de luz azul (no espírito da cobrinha) percorre a borda da foto conforme a rolagem.
  - **Hub → App:** o iPhone sobe da seção do Hub para a do app acompanhando a rolagem (a transição que o Michel já gosta, agora com movimento).
  - **Vaga privativa:** o cabo do carregador "se conecta": um traço SVG que vai do quadro até a vaga se desenha com a rolagem, acendendo os três passos.
  - **Síndicos:** a linha que já existe, corrigida (B-6.1), e cada etapa com um leve "acender" do ícone quando a linha chega nela.
  - **IT-41:** as quatro fotos saem de uma pilha e se espalham lado a lado com a rolagem (no celular, a faixa arrastável continua, com entrada animada).
  - **Mapa:** o traçado das divisas se desenha com a rolagem antes de os pins caírem; o número "300 estações" conta junto.
  - **Carrossel de prédios:** os cartões entram com uma leve rotação/profundidade que se desfaz ao chegar.
  - **"Por que a Eletrix":** a foto se abre como uma cortina ligada à rolagem; os três pilares sobem em sequência.
  - **Títulos de seção:** revelação por máscara ligada à rolagem (linha a linha), só nos títulos principais.
  - **Rodapé/fechamento:** o bloco final de contato sobe por cima da seção anterior (efeito de "cartão deslizando").
- **Qualidade obrigatória:** movimento suave e contínuo, sem engasgo (60 fps), sem pulos ao inverter a direção da rolagem, sem conteúdo "piscando". Animar só `transform`, `opacity`, `clip-path` e `stroke-dashoffset`. Nada de animar layout.
- **Não exagere em um ponto só:** variedade de efeitos, com coreografia. Não aplique o mesmo efeito em todas as seções.
- **Celular pensado à parte:** no celular, efeitos mais simples e mais curtos onde o espaço for pequeno, mas **com animação também** (o Michel quer detalhe nos dois). Nada de parallax que faça o texto tremer, nada de rolagem "sequestrada" (a rolagem continua livre e natural).
- **Seções fixadas (pin):** só se ficar muito bom e curto (no máximo uma seção fixada, e por pouca distância de rolagem). Se usar, teste muito no celular. Na dúvida, não use.
- **Leitura:** nenhum texto pode ficar ilegível durante a animação, e todo conteúdo tem que estar visível sem JavaScript.
- `prefers-reduced-motion: reduce`: os efeitos ligados à rolagem ficam no estado final, sem movimento (exceções já definidas: parceiros e cobrinha seguem as regras atuais).
- Atualize o `MOTION-SYSTEM.md` com as novas cenas, durações, pontos de disparo e a regra de rolagem.

#### B-6.4 Liberdade criativa máxima (o que o Michel mais quer desta rodada)
O Michel pediu explicitamente: **pense o máximo, use toda a sua capacidade de imaginação** e traga melhorias de animação que **realmente mudem a cara do site**. Não se limite à lista do B-6.2: ela é ponto de partida, não teto.

Como fazer:
1. **Pare e pense antes de codar (ultrathink, sem pressa).** Percorra a home inteira, seção por seção, rolando para baixo e para cima, no celular e no computador. Para cada seção, pergunte: qual é a história que essa seção conta, e qual movimento faria a pessoa *sentir* essa história? (energia fluindo, rede crescendo, prédio sendo preparado, carro conectando, app na mão).
2. **Use o universo da Eletrix como matéria-prima:** luz azul de LED, cabo e plugue, corrente elétrica, carga subindo, pins acendendo no mapa, quadro elétrico, garagem de prédio, o símbolo da marca (linha atravessando o círculo). As ideias mais fortes saem daí, não de efeitos genéricos.
3. **Gere muitas ideias (no mínimo 15)** em `REDESIGN-IDEIAS.md`, das mais simples às mais ousadas, e classifique cada uma por **impacto na percepção do site** (alto / médio / baixo) e **custo** (desempenho e complexidade).
4. **Implemente todas as de alto impacto** que respeitem os limites do B-6.3, mesmo que sejam complexas. O Michel prefere poucas cenas marcantes e muito bem feitas a muitos efeitos pequenos e iguais.
5. Pense também em **momentos de destaque únicos** (no máximo 2 ou 3 no site inteiro) que façam alguém mostrar o site para outra pessoa: por exemplo, uma cena em que a rolagem "carrega" algo (uma barra ou anel de carga enchendo enquanto a pessoa desce pela seção do app), o símbolo da Eletrix se desenhando, ou a rede de pins se conectando por linhas de luz no mapa. Escolha os seus.
6. **Interações além da rolagem** também valem: reação ao cursor no computador (luz que acompanha o mouse sobre cartões escuros, inclinação sutil 3D em cartões e no iPhone), toque com resposta no celular, estados de hover e de clique com personalidade.
7. Para cada cena implementada, **grave, assista e critique** como um diretor de motion de estúdio premiado: ritmo, suavidade, sentido, legibilidade. Refaça o que não estiver no nível.
8. Registre no relatório as cenas criadas, por que cada uma muda a percepção do site, e as ideias boas que ficaram de fora (com o motivo).

Limites que continuam valendo mesmo com liberdade total: desempenho (B-6.3), legibilidade, `prefers-reduced-motion`, rolagem livre (nada de sequestrar a rolagem) e as regras dos prompts anteriores.

#### B-6.3 Desempenho (limite)
- Meça a home com o Lighthouse (celular e computador, mediana de 7) **antes e depois**. Na rodada 4, o celular ficou em desempenho 92, LCP 2,82 s e TBT 180 ms.
- Com as animações novas, **o LCP do celular não pode piorar**, e o desempenho do celular não pode cair abaixo de **88**. Se cair, otimize (carregamento sob demanda, menos efeitos no celular, simplificação) até voltar ao limite. Registre os KB de JavaScript adicionados.
- Teste a fluidez com CPU 4× mais lenta: rolar a home inteira para baixo e para cima, gravar e conferir que não há engasgo.

### B-7. Cookies (LGPD) e acabamentos de site profissional 💡

#### B-7.1 Aviso de cookies com consentimento (obrigatório)
Todo site profissional no Brasil tem o aviso de cookies, por causa da LGPD. Faça do jeito certo, não só um banner decorativo:
- **Primeiro, faça o inventário:** liste em `REDESIGN-DECISOES.md` todos os cookies, scripts e serviços de terceiros que o site carrega hoje ou que o `GO-LIVE.md` prevê (Google Analytics, Meta Pixel, Search Console, mapas, fontes externas, formulário, etc.). O aviso tem que refletir o que existe de verdade.
- **Banner discreto e elegante** na primeira visita (no rodapé da tela, no estilo do site, sem cobrir o hero inteiro e sem brigar com o botão do WhatsApp), com três ações claras e de mesmo peso visual: **"Aceitar todos"**, **"Recusar"** (só os necessários) e **"Personalizar"**.
- **Personalizar** abre um painel com categorias e chaves liga/desliga:
  - **Necessários** (sempre ligados, explicados em uma linha)
  - **Análise / estatísticas** (ex.: Google Analytics)
  - **Marketing** (ex.: Meta Pixel, se for usado nos anúncios)
- **Nada de análise ou marketing carrega antes do consentimento.** Scripts dessas categorias só entram depois do "Aceitar" (ou da categoria ligada). Se usar Google Analytics, implemente o **Consent Mode v2** com tudo negado por padrão.
- A escolha fica guardada (com data e versão), não pergunta de novo a cada página, e pode ser **mudada a qualquer momento** por um link **"Preferências de cookies"** no rodapé.
- Texto curto e claro, em português, com link para a **Política de privacidade**. Nada de juridiquês longo no banner.
- Acessível (foco, teclado, leitor de tela, `prefers-reduced-motion`), sem layout shift e sem prejudicar a velocidade (componente leve, sem biblioteca pesada de consentimento).
- No celular: banner compacto, botões fáceis de tocar, sem tampar o conteúdo principal. Ajuste a posição do botão do WhatsApp enquanto o banner estiver aberto, para os dois não se sobreporem.

#### B-7.2 Política de privacidade e de cookies
- Revise a página `/politica-de-privacidade/` para incluir (ou atualizar) uma **seção de cookies** coerente com o inventário: o que é coletado, para quê, por quanto tempo, como mudar as preferências, direitos do titular pela LGPD e o canal de contato para pedidos de privacidade.
- Data de "Atualizado em" visível.
- **Não invente dados jurídicos** (ex.: nome do encarregado/DPO). Se faltar, deixe um campo marcado e registre em `REDESIGN-PENDENCIAS.md`, com a recomendação de o texto ser revisado por um advogado antes de ir ao ar.

#### B-7.3 Formulários
- Abaixo do botão de enviar, uma linha curta: "Ao enviar, você concorda com a nossa Política de privacidade" (com link). Avalie se precisa de caixa de seleção de consentimento e registre a decisão.
- **Proteção contra spam** sem atrapalhar o usuário (campo invisível "honeypot" e verificação de tempo mínimo de preenchimento; nada de captcha chato).
- Estados de envio caprichados: carregando, sucesso (com o próximo passo: "Recebemos. Nosso time responde em até…" só se o prazo for real; se não souber, não prometa prazo) e erro com saída (WhatsApp como alternativa).

#### B-7.4 Auditoria de "o que mais falta para parecer site de empresa grande" (pense e aplique)
Faça uma auditoria completa comparando com sites de empresas grandes e bem feitas (brasileiras e de fora) e **aplique o que fizer sentido**. Itens para conferir, sem se limitar a eles:
- **Página 404** bonita, com caminho de volta (busca de seções principais, home, WhatsApp).
- **Link "Pular para o conteúdo"** (acessibilidade) no topo de todas as páginas.
- **Botão "voltar ao topo"** discreto em páginas longas, se não conflitar com o WhatsApp.
- **Migalhas de navegação (breadcrumbs)** nas páginas internas e nos artigos, com schema `BreadcrumbList`.
- **Dados estruturados** da empresa: `Organization` (logo, redes sociais, contatos) e `LocalBusiness` com endereço, telefone e horários do suporte. Valide com o teste de resultados avançados do Google (ou o validador do schema.org).
- **Rodapé institucional completo e limpo:** razão social, CNPJ, endereço, links de Privacidade, Termos e "Preferências de cookies", redes sociais oficiais.
- **Selos de confiança reais** (ex.: garantia de 2 anos, suporte 24h, normas atendidas), só com informação verdadeira que já está no site.
- **Ícones e manifest** completos (já feitos na rodada 4: só confira).
- **Página de impressão** decente para páginas de serviço e artigos (estilos de impressão simples).
- **Estados de carregamento e erro** em tudo que depende de rede.
- **Medição de conversão** (depois do consentimento): eventos para clique no WhatsApp, envio de formulário, clique em "Baixe o App" e em telefone, para o Michel saber de onde vêm os clientes. Documente os eventos no `GO-LIVE.md`.
- **Segurança e confiança:** links externos com `rel="noopener"`, nenhum e-mail ou telefone quebrado, HTTPS em tudo, sem conteúdo misto.
- Qualquer outra coisa que você identifique. Registre em `REDESIGN-DECISOES.md` o que aplicou e o que ficou de fora (com o motivo).

---

## 3. VALIDAÇÃO (obrigatória, no navegador)

- Rode `npm run build`, `npm run links:check`, `npm run seo:check`, `npm run typecheck` e o lint sem erros.
- Screenshots em **360, 390, 430, 768, 1024, 1280, 1440 e 1920 px** da home, do menu "Operações" aberto, da gaveta do celular aberta e da `/contato/`. Salve em `qa/rodada-5/`.
- Gravações (sequências de quadros ou vídeo) da home **rolando para baixo e depois para cima**, no celular e no computador, mostrando as animações ligadas à rolagem indo e voltando. Salve em `qa/rodada-5/`.
- Teste de ponta a ponta:
  - Hero no celular: "clientes" na altura marcada; foto igual à de antes (compare screenshots); cobrinha sobre os contornos.
  - Topo do celular sem faixa cinza (emulação WebKit) e `theme-color` correta.
  - "Operações": abre, mostra Estações e Portfólio, leva às seções certas, fecha por clique fora e Esc; no celular, grupo na gaveta.
  - Computador sem "Suporte" no menu do topo; celular com Suporte na gaveta.
  - `/contato/`: grupos Comercial e Suporte no computador; no celular, ícone de suporte abre o popup com WhatsApp e Ligar.
  - Carrossel de prédios: números de fluidez antes/depois.
  - Animações ligadas à rolagem: avançam descendo e voltam subindo, sem engasgo, sem disparar antes da hora.
  - `prefers-reduced-motion: reduce` emulado: nada se mexe com a rolagem.
  - Navegação só pelo teclado na home, com foco visível.
- Lighthouse antes e depois (seção B-6.3).
- **Não afirme que testou algo que não testou.**

---

## 4. ENTREGÁVEIS

1. Branch `rodada-5` enviada ao GitHub, commits por item.
2. `RODADA-5-RELATORIO.md` (curto): uma linha por item B-1 a B-6 (feito / parcial / pendente + onde), lista das animações novas por seção, números do Lighthouse e da fluidez do carrossel antes/depois, KB de JavaScript adicionados, o que precisa ser conferido no iPhone real.
3. `MOTION-SYSTEM.md`, `REDESIGN-DECISOES.md`, `REDESIGN-IDEIAS.md` e `REDESIGN-PENDENCIAS.md` atualizados (seção própria da rodada 5).
4. Screenshots e gravações em `qa/rodada-5/`.

---

## DIRETRIZ FINAL

O Michel quer sentir o site **vivo**: ao rolar, as coisas se montam, se conectam e respondem, e ao voltar elas se desfazem com a mesma suavidade. Movimento com personalidade e acabamento de estúdio, fluido no celular e no computador, sem travar e sem sacrificar a velocidade. Critique cada cena rolando para baixo e para cima, e só pare quando estiver impecável.
