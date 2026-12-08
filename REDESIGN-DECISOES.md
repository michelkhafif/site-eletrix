# Redesign v2: decisões

Branch: `redesign-v2` (não foi feito merge na principal nem publicação). Este arquivo registra o plano de design e todas as decisões tomadas sem consulta.

## 1. Plano de design (passada 1)

**Conceito.** Um site de infraestrutura de energia, não de "app de carro". O universo visual vem do que a Eletrix faz: o LED azul do carregador, o cabo, a garagem do prédio, o quadro elétrico. Seções escuras (azul-marinho) alternam com seções brancas e com um azul bem claro da marca, e uma única faixa de azul pleno (troca de operador) funciona como respiro de cor.

**Cor** (tokens em `tailwind.config.ts` e `globals.css`)
| Nome | Hex | Uso |
|---|---|---|
| Azul Eletrix | `#10B7FF` | ação: botão primário, números das etapas, pins, destaques |
| Azul-marinho profundo | `#050B14` / `#0A1220` | hero, mapa, depoimentos, rodapé (`dark` e `ink`) |
| Azul-céu | `#E3F5FE` | seções intermediárias (`paper`), troca de cor entre brancas |
| Azul sólido | `#10B7FF` com texto `#04101D` | faixa "troca de operador" (`brand`) |
| Branco | `#FFFFFF` | seções de leitura (`light`) |
| Azul de texto em fundo claro | `#0877AD` | links e rótulos (contraste AA em branco e no azul-céu) |

**Tipografia.** Mantive Manrope (títulos) e Inter (texto), já self-hosted. Alternativas avaliadas: trocar por uma fonte com mais personalidade. Descartei: a Manrope em peso 800 tem boa leitura em português, números tabulares e combina com a marca; trocar custaria o carregamento de uma fonte nova sem ganho claro.

**Layout.** Grade de 1240 px, alinhamento à esquerda (leitura), títulos de seção curtos sem rótulo acima, uma ação principal por bloco.

**O elemento memorável (onde ousei).** O hero: foto real de um carro carregando, escurecida, com um feixe de LED azul que cruza a imagem lentamente. O mapa é o segundo momento (pins em gota que brilham defasados). O resto é disciplinado.

**Revisão contra o genérico.** Uma primeira ideia era repetir o padrão "3 cards iguais com ícone" em Por que a Eletrix e Qual é o seu caso. Mudei: Por que a Eletrix virou composição editorial (foto grande + sobreposta, três pilares em linhas, sem cartões); Qual é o seu caso usa ilustração própria no topo de cada cartão, com lista de soluções e botão cheio.

## 2. Decisões por item

### C-1 Hero
- **H1 escolhido:** "Rede de recarga para carros elétricos, do prédio à sua vaga." Alternativas descartadas: "A rede de recarga que também instala na sua vaga" (comprida e menos clara para o gestor); "Onde o seu carro elétrico carrega: no prédio, no trabalho e na sua vaga" (3 linhas longas no celular). Escolhida porque diz "rede" (tamanho), "recarga" e "carros elétricos" (SEO) e "do prédio à sua vaga" (gestor e morador), em 3 linhas no celular.
- **Foto:** `totem-orelhao` (carro plugado, real). É a única foto real com carro conectado no repositório. Origem 960 × 1280 (retrato); no desktop é recortada em paisagem com `object-position` 50% 74% (plug visível) e overlay escuro. Fica levemente ampliada no desktop (1,5×), mas o overlay mascara. **Pendência:** foto em paisagem e alta resolução melhoraria o hero (ver pendências).
- **LED:** feixe diagonal de luz azul (gradiente translúcido, `mix-blend-mode: screen`) que cruza a foto em 9 s com pausa; mais um filete de luz que pulsa na base do hero. Só `transform` e `opacity`. Desligado com `prefers-reduced-motion`. Descartei o pulso ao longo do cabo: a posição do cabo muda em cada recorte (mobile/desktop), e um erro de alinhamento ficaria pior que o feixe.
- **Link do síndico:** leva a `/condominios/` (a página que mostra o caminho completo laudo → IT-41). A alternativa era `/adequacao-it-41/`, que cobre só o último passo e não cumpre a promessa "do laudo à IT-41".
- **Números:** contam em escadinha (220 ms de defasagem), 1,5 s, easing quártico; largura reservada com um espaço invisível com o valor final; o valor final está no HTML (texto para leitor de tela).
- Removidos: eyebrow, parágrafo, colagem, cartão "Recarregando", parallax.

### C-2 Parceiros
- Ficam logo abaixo do hero, em fundo **branco**. Logos monocromáticos cinza-azulado sobre branco (um único tratamento para não virar colcha), escala 1,45× (antes 1×). Altura e área ótica continuam normalizadas por proporção.
- Sem botão de pausa e sem "ver todos". A rolagem pausa com hover e foco (CSS; o contêiner recebe foco por teclado) e some com movimento reduzido (vira grade estática). Duplicata `aria-hidden`.

### C-3 Menu mobile
- **Causa real:** o `<header>` tem `backdrop-filter`, que cria um bloco de contenção para elementos `position: fixed`. O painel do menu (fixo, dentro do header) ficava com a altura do header (72 px), invisível, enquanto o `overflow: hidden` do body já travava a rolagem. Correção: o painel agora é irmão do header, não filho.
- Também: `100dvh`, safe area, rolagem interna, Esc, fechar ao tocar em link, foco preso no painel (Tab circular) e devolvido ao botão. Testado em 390 × 844, 360 × 640 e 844 × 390 (paisagem).
- Fechar ao tocar fora: o painel ocupa a tela toda; não há "fora" no mobile.
- Bottom navigation: não adotei (poucos destinos; o menu em tela cheia resolve).

### C-4 Qual é o seu caso?
- Ilustrações SVG próprias (`CaseIllustrations.tsx`), um traço só, fundo marinho, azul da marca. Morador = carro na vaga, carregador de parede e medidor; Síndico = prédio com escudo e check; Comércio = torre e garagem com vários carregadores.
- Numeração 01–07 removida em todo o site (só ficou em sequências reais: etapas do síndico, passos do app e "Como funciona").
- A lista do morador inclui "Carregadores a partir de R$ 2.799" e a do comércio inclui "Troca de operador" (são soluções reais desses perfis).

### Diretriz de cor e botões
- `paper` virou azul-céu, `light` virou branco puro (antes: cinzas). Botões: primário azul; secundário agora é azul-marinho cheio; `onDark` tem preenchimento azul translúcido e contorno azul. Nenhum botão é só contorno cinza. Seta nos botões só quando passada explicitamente (padrão agora é sem ícone).
- Rótulos em caixa alta espaçada removidos de todo o site; os rótulos de seção ("eyebrow") deixaram de ser exibidos nas seções (`Band`), e nos heros de página só ficam quando carregam informação ("Para prédios corporativos e shoppings").
- Animação de entrada por seção removida (era o `data-reveal`). Os atributos continuam no HTML, sem efeito.

### C-5 Mega menu
- Painel com fundo sólido (`ink-900`) e divisórias **brancas** sólidas (1 px), sem transparência. White label saiu do menu e do rodapé (a página `/white-label/` continua existindo, no sitemap). Rótulos "Medir/Preparar..." continuam como pequenas etiquetas, sem caixa alta.
- Card em destaque do Hub mantido; a frase "AAA" saiu daí e do rodapé (fica só no Hub).

### C-6 Etapas do síndico
- Stepper de verdade: círculos numerados 1–4 ligados por linha, **alinhados ao centro dos círculos** (calculado em CSS, testado). Verbo + serviço + frase + preço (só laudo "A partir de R$ 2.799" e "Orçamento após visita técnica") + link. No celular vira linha do tempo vertical com a linha à esquerda.
- **Preço da IT-41 removido de todo o site** (home, página, FAQs, guias, calculadora). A calculadora IT-41 foi apagada (`It41Calculator.tsx`) porque só existia para calcular esse preço. Substituí por "Orçamento após visita técnica". O botão principal da página IT-41 agora é "Agendar visita técnica".
- Os dois textos soltos viraram um bloco único de duas linhas.

### C-7 Estações
- Seção `#estacoes` na home: 6 fotos de SP à esquerda (grade 2×3; no celular, carrossel horizontal com snap) e o mapa à direita.
- **Mapa:** SVG estático gerado em build (`scripts/build-map.mjs`) a partir da API de malhas do IBGE (qualidade mínima). Divisas estaduais de todo o Brasil e municipais nos 6 estados com pontos (SP, RJ, PR, SC, RS, BA); enquadramento no Sul/Sudeste até a Bahia. Dois arquivos em `public/mapa/` (carregados como imagem, lazy; nenhum JS de mapa no navegador): `rede-brasil.svg` (366 KB, 121 KB comprimido) e `rede-grande-sp.svg` (44 KB). A meta era < 300 KB comprimido.
- **Pins:** gota com gradiente e sombra de contorno, halo que pulsa com atraso diferente em cada pin (CSS dentro do SVG, respeita movimento reduzido). Os "a instalar" têm opacidade levemente menor; o brilho é o mesmo.
- **Detalhe da Grande SP:** recorte ampliado no canto (o mar à direita do mapa estava vazio), com a moldura tracejada no mapa principal.
- **Dados:** `src/data/estacoes.json` (nome, cidade, UF, lat, lng, status `operando` | `a-instalar`), gerado por `npm run data` a partir do CSV. 94 operando + 10 a instalar. **Regra de privacidade mantida:** linhas "Não" (vagas privativas e pins provisórios) nunca entram.
- `/empreendimentos/` e `/estacoes/` viraram páginas de redirecionamento (meta refresh + link) para `/#estacoes`, fora do sitemap. Links internos atualizados. Os componentes do mapa interativo antigo (MapLibre) foram apagados.
- O mapa não tem clique nem tooltip (conforme pedido), com `alt` descritivo.

### C-8 "Do Sul ao Nordeste"
- Seção removida inteira. A frase "Nenhuma estação foi desinstalada por falta de suporte" foi reaproveitada em "Por que a Eletrix" (pilar Confiança).

### C-9 Por que a Eletrix
- Composição editorial: foto vertical grande + foto horizontal sobreposta (técnico plugando) à esquerda; à direita, três pilares em linhas (Padrão, Operação, Confiança), uma frase forte e uma prova curta em cada. Sem ícones, sem cartões. "AAA" não aparece na home.

### C-10 App
- Sem nota e sem estrelas, em todo o site (home, página do app, FAQ, metadados). Mockup de iPhone em CSS (moldura fina, ilha dinâmica, botões laterais, sombra suave) com a **captura real** do app (`app-mapa`). Não mostra % de bateria. Três passos curtos. Links oficiais das lojas em `src/config/site.ts` (valem para o site todo, inclusive o rodapé).

### C-11 Rosto do Michel
- Removidos: seção "Liderança" da página Sobre; arquivos `public/images/ceo-*`; entrada `ceo` do manifesto e do script de imagens; a menção ao nome nos textos alternativos.
- **A matéria do Estadão (`estadao-predios`) trazia o retrato dele no cabeçalho.** Desfoquei esse retrato no arquivo-fonte (`imprensa_estadao_2_sem-rosto.jpg`, dentro de `_materiais/`, fora do Git) e regerei a imagem. O nome do autor no título da matéria permanece (é o texto do jornal).
- OG images: nenhuma usa foto de pessoa.

### C-12 / C-13 Dúvidas e rodapé
- Dúvidas frequentes na home: 5 perguntas (lei, custo, energia, IT-41, potência), cada resposta com link "Ler o guia completo" + "Ver todas as dúvidas" para `/guias/`. FAQPage JSON-LD gerado a partir do mesmo conteúdo visível.
- O bloco "Dúvidas sobre…" foi adicionado ao fim de 11 páginas de serviço (`DuvidasSobre.tsx`), com 4–5 links.
- **Estrutura de /guias:** hoje é uma lista plana de 5 guias, não "5 grupos → grupo → artigo" como descrito na Parte 1. Não reestruturei (Parte 8: preservar URLs e conteúdo); registrei nas ideias.
- Rodapé: marca + slogan + lojas + Instagram; colunas Soluções e Empresa (acordeão no celular); Fale com a gente (contatos como estavam); linha final legal. Sem White label, Empreendimentos, Mapa, Parceiros, Imprensa e lista de artigos. "Central de dúvidas" → `/guias/`.

### C-14 Hub
- Foco em prédios corporativos e shoppings (título, texto, tabela de comparação, FAQ, metadados). Removidos: seguro de até R$ 500 mil e dashboard em tempo real (da página do Hub, da home, da página de empresas, do FAQ e da frase de "troca de operador"). A frase "AAA" ficou no Hub. Hotéis, comércios e galpões saíram dos textos do Hub e a descrição do Rent (hotéis, pequenos comércios) ficou como estava.
- A página de **cidades** (`/campinas/`) ainda cita galpões como caso; não mexi (é descrição local de um empreendimento real, Bresco Viracopos).

### C-15 Header
- Soluções ▾ · Estações · Sobre; à direita App · Suporte · "Fale com a Eletrix" (visíveis a partir de 1024 px). Sem Empreendimentos e Guias. "Estações" aponta para `/#estacoes` (rola com suavidade e compensação do header, desligada com movimento reduzido). Botão de WhatsApp flutuante: só ícone no celular, respeitando a safe area.

### C-16 Páginas internas
- Mudanças nos componentes compartilhados (botões, rótulos, numeração, links "Ver mais" sem seta) refletem em todas. Revisão visual página a página em `qa/depois/` (ver relatório).

## 3. Outras decisões
- `playwright` entrou como `devDependency` (QA). O Chromium da cache dele não bate com a versão instalada; os scripts usam o Edge do sistema (`channel: 'msedge'`).
- `scripts/map-cache/` (JSON bruto do IBGE) está no `.gitignore`; o SVG final é commitado.
- Não adotei animações de entrada por seção. Movimento automático na página inteira: LED do hero, contagem, marquee de logos e pulso dos pins.

## 4. Correção posterior: faixa de parceiros (C-2, revisão do Michel)
Substitui a decisão do item C-2 acima. A faixa volta a ser uma rolagem horizontal, sem grade estática:
- Rolagem automática e contínua, em loop infinito e sem emenda: a lista é repetida uma vez e a animação vai de 0 a -50%. Velocidade de cerca de 70 px/s (140 s por volta), calma o bastante para reconhecer cada marca.
- Sem botão de pausa, sem "ver todos", **sem pausa no hover ou no foco** e sem qualquer controle. A faixa nem recebe foco por teclado.
- **Roda também com `prefers-reduced-motion`**, por pedido expresso. O marquee é a exceção à regra de reduzir movimento; a grade estática foi removida. Registro o risco: usuários sensíveis a movimento verão a faixa rolando (o movimento é lento e linear).
- Logos maiores (escala 1,6× contra 1,45× antes), com a mesma área ótica entre eles (altura e largura calculadas pela proporção de cada logo). Células de 200 px no celular e 240 px no desktop; no celular a faixa também roda.
- Fundo continua claro (branco), contrastando com o hero escuro.

---

# Rodada 3 (27/11/2026)

Branch `rodada-3`. Onde esta seção contradiz as anteriores, vale esta. 💡 marca os itens com liberdade criativa.

## R-1 Header 💡
- **A (escolhida):** os seis itens continuam visíveis a partir de 1024 px, com fonte e respiros menores abaixo de 1280 px e sem o ícone de "Suporte" nessa faixa. Medido em 1024, 1152, 1280, 1440 e 1920: nada encosta nem quebra linha.
- B: juntar "Parceiros" e "Sobre" em um menu "Mais". Esconde justamente o item novo.
- C: menu hambúrguer até 1279 px. Esconde tudo em muitos notebooks.
- "Home" e "App" rolam com suavidade quando já se está na home (sem suavidade com movimento reduzido) e levam o foco à seção.
- "Fale com a Eletrix" leva o contexto da página (na IT-41, já abre em síndico + IT-41). Na home e nas páginas institucionais abre sem escolha, para a pessoa decidir.
- Menu do celular: "Baixe o App" e "Suporte" lado a lado, acima do botão principal.
- Menu Soluções entre 1024 e 1279 px: três colunas, sem a foto em destaque ("IT-41" quebrava no meio).

## R-2 Suporte em popup
- `<dialog>` nativo (`showModal`): resto da página inerte, Esc, foco devolvido. Folha de baixo para cima no celular.
- Qualquer link para `/suporte/` abre o popup; a página continua como alternativa sem JavaScript.
- 0800 em primeiro, em marinho; WhatsApp em verde claro, com o horário em destaque.

## R-3 Contato 💡
- **A (escolhida):** fundo marinho com a foto do Aqwa bem apagada, três canais compactos e o formulário em cartão claro. No desktop, canais à esquerda e formulário à direita.
- B: faixa escura em cima e formulário "subindo" sobre uma seção clara. Empurra o formulário para baixo no celular.
- C: tela dividida com foto grande. Boa no desktop, inútil no celular.
- Perfil virou um seletor de três posições; "Endereço" é obrigatório; "Condomínio" é opcional para o morador.
- Nas outras páginas: cartões das seções brancas ganharam azul claro (`--card: #f2f9fe`), para não haver caixa branca sobre branco.
- Endereço e CNPJ ficam na linha final do rodapé (o endereço saiu da coluna "Fale com a gente").

## R-4 LED do hero 💡
- **A (escolhida):** contornos traçados à mão em curvas de Bézier sobre a foto original (`src/data/hero-led.json`), conferidos com `scripts/qa/led-overlay.mjs`. A luz segue uma história: cabo → plugue → tampa e porta de recarga → capô e para-lama → orelhão → carregador → tomada → segundo orelhão → prédio.
- B: detecção automática de bordas (sharp/potrace). Descartada: centenas de fragmentos serrilhados, sem como coreografar.
- C: um traço único ligando todos os objetos. Os saltos entre objetos pareceriam falha.
- D: canvas. Descartado pelo pedido de leveza.
- **Enquadramento:** o recorte antigo no desktop cortava o orelhão e o carro. Agora o desktop mostra a foto inteira à direita do texto, com uma cópia desfocada ao fundo; no celular, foto em cima e texto logo abaixo. Foto e SVG usam a mesma moldura calculada em CSS, então a luz fica sobre as bordas em qualquer largura.
- **Desempenho:** a primeira versão, só em CSS, mantinha 60 animações ligadas e ocupava cerca de dois terços de um processador simulado 4x mais lento. A versão final (`LedRunner.tsx`) mexe só no trecho aceso, a 32 quadros por segundo, começa depois do carregamento, para fora da tela ou com a aba escondida e não roda com movimento reduzido. Na mesma simulação: cerca de um quinto com aceleração gráfica, de um terço à metade sem ela.
- No celular o halo largo foi desligado.

## R-5 e R-6 Hero e números
- Os três caminhos do hero vão para `/contato/` (empreendimento; morador + vaga; síndico + IT-41).
- Números novos em `src/config/site.ts`. Parados, os algarismos voltam ao espaçamento proporcional (o "+11" parecia "+1 1").

## R-7 Parceiros
- Um tom só, gerado a partir do canal alfa, com receita por logo para não perder recortes: BBZ (letras vazadas), Jaime, GarageInn e Intercity (desenhos claros dentro de formas coloridas), Elias Victor Nigri (só nos círculos) e shpaisman (símbolo em dois tons).
- Tamanho por área óptica corrigida pela densidade de tinta, com ajuste fino por marca. Mesmo intervalo entre todos.
- Ordem fixa em `src/data/partners.ts`, alternando largos e compactos e espalhando os grandes nomes.

## R-8 Fotos dos perfis
- As três em 4:3, recortadas no pipeline com o carregador no centro e leve ajuste de luz. Botões: "Pedir visita técnica", "Falar com um especialista", "Quero oferecer recarga".

## R-9 Hub
- Seis diferenciais; o do app é destacado em branco e leva à seção seguinte. Botão "Quero o Eletrix Hub"; abaixo, um link para a página do Hub (mantém o caminho para o conteúdo detalhado).
- "Dashboard" e "Aplicativo individualizado" também entraram em `/eletrix-hub/`, para home e página não se contradizerem (a rodada 2 tinha removido o dashboard de lá).

## R-10 App logo depois do Hub 💡
- **A (escolhida):** o iPhone avança da seção do app sobre a seção do Hub, e o item "Aplicativo individualizado" tem a chamada "Veja o app".
- B: as duas seções no mesmo fundo, com uma frase-ponte. Menos memorável e perde o ritmo de cor.
- C: celular fixo acompanhando a rolagem. Mais complexo e cansativo no celular.
- A barra de status da captura foi limpa (horário e bateria de quem fez a captura).

## R-11 Página de parceiros 💡
- **A (escolhida):** fundo marinho, logos brancos em cartões, três faixas (64, 76 e 70 s por volta), a do meio no sentido contrário; pausa no mouse e no foco; com movimento reduzido, grade 7 x 4.
- B: fundo claro com logos cinza. Repetiria a faixa da home.

## R-12 WhatsApp 💡
- Balão: **"Como podemos ajudar?"** (escolhida); "Fale com a gente" (repete o rodapé); "Posso ajudar?" (soa como uma pessoa só).
- Entra após 4 s; no celular recolhe sozinho após 9 s; some quando ficaria sobre botão, formulário, pergunta recolhida ou texto do rodapé. Descartei deixá-lo sempre visível com espaço reservado no fim das páginas.

## R-13 Fechamento dos síndicos 💡
- **A (escolhida):** bloco marinho que encerra as quatro etapas, na mesma grade, com a frase, o botão e o link para o caminho completo.
- B: faixa azul de ponta a ponta: já existe a da troca de operador logo abaixo.
- C: um quinto nó na linha do tempo: confundiria a sequência.

## R-14 Onde a Eletrix opera 💡

Composição **A (escolhida)**

```
+----------------------------------------------------+
| Onde a                      ::: mapa :::           |
| Eletrix opera.            :: oo    oo  ::          |
| +300 estações...            : oo oo oo :  +------+ |
| (Norte)(Nordeste)(...)        :ooo:       | G.SP | |
| | legenda                      :o:        +------+ |
|----------------------------------------------------|
| Alguns endereços da rede              <   ||   >   |
##|########|########|########|########|########|######  (borda a borda)
| ==--------  01 / 15                                |
+----------------------------------------------------+
```

Composição B

```
+----------------------------------------------------+
|          +300 estações em 11 estados               |
|  SP 14  |          :::: mapa grande ::::           |
|  PR 6   |          ::::::::::::::::::::            |
|  ...    |          ::::::::::::::::::::            |
|----------------------------------------------------|
#### carrossel ####
```

B foi descartada: o mapa é alto (900 x 1353) e em largura total passaria de uma tela, com vazios dos lados; e a lista por estado exporia a diferença entre os dados (10) e o número oficial (11). Por isso a lista é por região, que confere: há pontos nas cinco.

- **Mapa:** divisas municipais nos 10 estados; pins em gota, três por endereço novo; Grande São Paulo com a capital realçada; na área do detalhe o mapa geral mostra menos pins. Duas versões do SVG: com movimento reduzido a página escolhe a parada.
- **Carrossel:** 15 prédios (os 11 pedidos, depois Thera, Pinheiros One, Arquipeo e Faria Lima Financial Center). Cartões quadrados, o atual alinhado à margem do texto. Além de pausar no mouse, foco, aba escondida e fora da tela, ganhou um **botão de pausa** (WCAG 2.2.2). "Berrini 500" passou a "B500". Quantum e CBOP são imagens de projeto, ditas no texto alternativo.

## R-15 Depoimentos 💡
- **A (escolhida):** um depoimento principal com foto da operação e dois menores em cartões claros, cada um com o trecho que resume o resultado marcado.
- B: carrossel de um por vez: esconde dois terços da prova.
- C: depoimento com número ao lado: não há números reais por cliente.

## R-16 e R-17
- Um único componente de cartão de matéria na home e em `/imprensa/`.
- Fechamento da home em dois painéis de mesma altura. No esquerdo, três passos curtos (o que acontece depois), canais e contatos.

## R-18
- A variável de repositório `SITE_ENV=production` liga o modo de lançamento sem editar código; sem ela, o deploy continua como teste.
- Acrescentados: `CNAME`, `_redirects`, redirecionamento das âncoras do site antigo, `favicon.ico`, suporte na página 404, política de privacidade com os campos atuais.
- Corrigido o envio ao GA4 e ao Meta Pixel (como estava, o GA4 não registraria nada quando fosse ligado).

## Outras
- Movimento reduzido: agora inclui a faixa da home (ver pendências).
- Ícone de WhatsApp: o glifo oficial no site todo.
- Desempenho: foto do hero em 640 px no celular; o carrossel monta as cópias do laço depois de carregar; os logos das faixas carregam depois da página.

---

# Rodada 4 (28/11/2026)

Branch `rodada-4`. Onde esta seção contradiz as anteriores, vale esta. 💡 marca os itens com liberdade criativa. Movimento detalhado em `MOTION-SYSTEM.md`.

## A-1 Ícones e compartilhamento
- Em 16 e 32 px o ícone original vira borrão (comparação ampliada feita antes de decidir): esses dois tamanhos usam uma versão redesenhada só com o símbolo. De 48 px para cima, o ícone do app.
- `favicon.svg` saiu: navegadores o prefeririam ao ícone do app.
- A imagem padrão (`og/eletrix.png`) é desenhada no navegador, com a fonte do site. Vale para home, Sobre, Contato, Suporte, Parceiros, Perguntas, Privacidade, Termos e a página 404. **Produtos, guias, cidades e imprensa mantêm a imagem própria**, com foto, porque dizem do que trata o link.

## A-2 Vaga privativa 💡
- **A (escolhida):** foto alta à esquerda (carregador com as duas placas), à direita título, três passos numerados (é sequência), preço, "Agendar visita" e dois links discretos. No celular: foto, passos, preço, botão.
- B: faixa escura de ponta a ponta com a foto sangrando à direita e passos na horizontal. Bonita, mas viraria um segundo hero logo depois do app e esconderia o preço.
- A observação obrigatória sobre o preço (equipamento, estoque, instalação à parte) fica em letra pequena sob o botão.
- A página de instalação residencial não foi alterada: diz o mesmo (medidor da unidade, visita gratuita).

## A-3 IT-41 💡
- **A (escolhida):** introdução e botão em cima; quatro fotos 3:4 lado a lado com legenda; no celular, faixa que se arrasta, com a próxima aparecendo na borda.
- B: lista de itens à esquerda e uma foto grande que troca. Esconde três das quatro fotos.
- C: grade 2 x 2. Ocupa duas telas no celular e no notebook.
- Sem numeração: são itens, não etapas.
- A home mostra o **botão de emergência individual** (foto 4); a página `/adequacao-it-41/` fala em botoeira por pavimento e módulo por carregador. Não é contradição (a norma prevê a chave local), mas confira em PENDENCIAS.

## A-4, A-11 Destinos
- Fonte única em `src/data/destinations.ts`, usada pelo menu do computador, do celular e pelos cartões.
- Só "Pedir visita técnica" virou "Quero um orçamento"; os botões dos outros dois cartões ficaram como estavam.
- As páginas de produto continuam acessíveis pelo rodapé, pelos links "Saiba mais" das etapas, pelas seções novas e pelo mapa do site.

## A-5 Gaveta
- 85% até 639 px; em tablets, no máximo 27 rem (85% de 768 px seria quase tela cheia de gaveta).
- Fecha pela fresta, pelo X, por Esc, por um link ou arrastando.

## A-6, A-7 Parceiros
- Nada pausa a faixa, nem em `/parceiros/`. Com "reduzir movimento" continua parada (a exceção do M-7: valem as regras que já existiam).
- Logos 18% maiores nas duas larguras.

## A-8 Balão
- Sempre visível. Para não tomar a tela, a frase quebra em duas linhas abaixo de 1536 px. O botão verde também deixou de se esconder.
- Compensações: espaço extra no fim do rodapé e `scroll-padding-bottom`, para o que recebe foco parar acima dele. Ele some apenas atrás do menu do celular aberto e do popup de suporte.

## A-9 Cobrinha
- Só o tempo: o ciclo passou a ser o intervalo entre o primeiro trecho e o ponto em que o próximo "cabo" começaria, usando a mesma sobreposição dos demais trechos. A cauda do prédio termina enquanto o cabo já saiu.

## A-10 Hero no celular
- Foto 26 px mais baixa e respiros menores entre título, botões, link e números. Os números sobem cerca de 55 px.

## A-13 Hub
- Linhas de apoio de uma frase, para os títulos curtos não perderem o conteúdo do contrato (36 meses, sem multa, 100% da energia, 12 horas). Ícones em contorno azul sobre o mesmo quadrado.

## A-14, A-15 App 💡
- **A (escolhida), "palco em arco":** a tela da frente reta; uma de cada lado, menor, girada em perspectiva, escurecida e fora de foco; as outras duas escondidas atrás. A cada troca a da direita avança, a da frente recua para a esquerda e a próxima surge por trás. Mola suave de 0,9 s. Mantém o iPhone "saindo" do Hub.
- B, "baralho": a tela da frente sai para o lado e volta ao fim da pilha. Mais movimento, menos profundidade, e o gesto de descartar sugere que a tela foi rejeitada.
- O desfoque é uma cópia de 96 px de cada tela sobreposta com opacidade: nada de `filter: blur` animado.
- Acrescentado um botão de pausa (WCAG 2.2.2). No computador, os controles ficam sob o iPhone, e a base do aparelho alinha com a linha do "Baixe o App".
- As cinco telas receberam a mesma barra de status limpa (9:41, sem a bateria de quem fez a captura). O conteúdo das telas não mudou.

## A-16 Portfólio
- Entre 1024 e 1099 px, "Baixe o App" perde o ícone; abaixo de 1360 px, "Suporte" perde o ícone. Os sete itens continuam visíveis.
- Engasgo: o trilho redesenhava 45 cartões a cada passo e as fotos eram decodificadas já em movimento. Agora é um transform aplicado direto, com as fotos prontas antes.
- Bolinhas no lugar da barra; o botão de pausa ficou ao lado do título.

## A-17, A-18, A-19
- Foto do "Por que a Eletrix" em 16:10 só abaixo de 1024 px.
- Estadão: em vez de pintar o quadro, o nome e o título passaram para o lugar dele e o fio do cabeçalho foi refeito.
- Sobre: abre com a garagem das cinco estações e os números apoiados na foto; três princípios com foto e três em lista; a frase da prova em faixa azul com "Ver parceiros"; dados da empresa. Não existe linha do tempo no material, então nenhuma foi criada.

## A-20 Fundos 💡
Capturas dos quatro caminhos aplicados em "Qual é o seu caso?": `qa/rodada-4/fundos-*.jpg`.

1. **Branco e marinho:** seção branca, cartões brancos com borda. Limpo, mas é o "todo branco" já rejeitado.
2. **Luz e profundidade:** cinza neutro com luz suave e cartões claros com sombra. Melhor que o azul, ainda parado.
3. **Cartões escuros sobre claro (escolhido):** fundo neutro quase branco e cartões marinho com as fotos claras no topo. É o contraste que dá vida, e as fotos de parede branca saltam.
4. **Foto de fundo:** garagem escurecida atrás dos cartões. Compete com as três fotos dos cartões.

Sistema aplicado na home: `light` (branco), `paper` (neutro com luz de cima, sem azul), `ink` e `dark` (marinho), `brand` (azul pleno só na troca de operador). Sequência: hero escuro · parceiros branco · perfis neutro · Hub marinho · app branco · vaga neutro · síndicos marinho · IT-41 neutro · estações escuro · por quê branco · troca azul · depoimentos marinho · imprensa branco · dúvidas neutro · contato escuro. As páginas internas herdam os mesmos tons, sem azul-claro.

## Parte M
- Sem GSAP nem Motion (motivo em `MOTION-SYSTEM.md`).
- Transições entre seções por emendas coloridas foram descartadas: o ritmo de tons já separa, e um degradê entre claro e escuro cria uma faixa cinza sem função.

## M-6 Desempenho (ajustes depois de medir)
- Primeira medição: celular 91 (antes 95), LCP 2,97 s (2,74), CLS 0,018, acessibilidade 97.
- Corrigido: balão fora da caixa do botão (não desloca nada); título sem divisão em palavras e movido só com `translate`; efeitos fora da primeira tela preparados com o navegador livre; transições que disparavam no carregamento desligadas; profundidade do hero só de 768 px para cima; carrossel de prédios montado ao se aproximar; bolinhas dos prédios no celular viraram indicador (alvos pequenos demais).
- A troca de página saiu do `template.tsx` para o componente de movimento.
- `experimental.cssChunking: false`: a folha global passou do limite do agrupador do Next e as fontes saíam em um segundo arquivo que bloqueava a pintura.
- Faixa de logos com `overflow: clip`: o navegador deixa de pedir os logos fora da tela.
- Resultado final no relatório. Para ganhar o resto, o caminho seria dividir a home (carregar o carrossel do app e o menu do celular só quando necessários), com mais complexidade.

---

# Rodada 5 (29/11/2026)

Branch `rodada-5`. Onde esta seção contradiz as anteriores, vale esta.

## B-1 Hero no celular
- Medida no print: tela de 440 × 956; "clientes" precisava descer cerca de 62 px CSS.
- O bloco desce `clamp(0, altura da tela − 580 px, 62 px)`: 62 px a partir de 642 px de altura útil; abaixo disso desce menos, e com 580 px ou menos não desce, para os números continuarem na tela.
- A foto não mudou (mesma altura, recorte e posição). Só o véu escuro do pé dela encolheu junto com a descida, para o plugue aparecer.
- Para a faixa de parceiros continuar aparecendo: respiro menor sob os números e acima do título da faixa.
- Descartado: mover ou aumentar a foto (o pedido manda não mexer) e descer 62 px fixos (esconderia os números em telas baixas).

## B-2 Topo cinza no iPhone
- Causa provável: o Safari do iOS 26 ignora `theme-color` e pinta a área do relógio a partir do elemento fixo no topo. O cabeçalho só tinha um degradê translúcido sobre o corpo branco, e a mistura dá o cinza do print. Fontes: hawkshift.com, domfly.com e 1ar.io (não há documentação oficial da Apple).
- Alternativas: (A) só o `theme-color`: o Safari ignora; (B) cabeçalho transparente que não recebe toques, deixando a foto sob o relógio: não é "a cor escura do site"; **(C, escolhida)** tira fixa opaca de 12 px na cor do cabeçalho, degradê partindo dela, `html` e `body` escuros (o `main` continua branco), `viewport-fit=cover` com áreas seguras.
- Ao rolar, o cabeçalho no celular é opaco: no topo não aparece faixa de outra cor.

## B-3 Menu "Operações"
- Mesmo comportamento do "Soluções" (mouse, clique que fixa, Esc, clique fora), agora com um só estado: um menu aberto por vez. Fecha também quando o foco do teclado sai.
- Painel pequeno sob o botão, com ícone e uma linha por item. Na gaveta, grupo que abre e fecha.
- Com um item a menos e sem o "Suporte", o cabeçalho ganhou respiro entre 1024 e 1440 px, e "Baixe o App" mantém o ícone em todas as larguras.

## B-4 Suporte e contato
- No `/contato/` do celular não havia ícone de telefone: o atalho já abria o popup, com um fone de ouvido pequeno. Troquei por um **atendente com fone e microfone**, que se lê como suporte.
- No computador, dois blocos com título ("Comercial: orçamentos e visitas" e "Suporte: problema em uma estação"), com tons diferentes. No suporte, o telefone liga direto e o WhatsApp abre a conversa.

## B-5 Carrossel de prédios
- Medido antes (CPU 4×): 45 cartões, trilho de 13 a 18 mil px, 608 KB de fotos no celular. A causa maior, porém, estava na seção de cima: os **halos pulsando dentro do SVG do mapa** redesenhavam o mapa a cada quadro. Só retirando o mapa, os quadros lentos no celular caíam de 28% para 4%.
- Mudanças: só os cartões que cabem na tela (6 a 8), posicionados por CSS; fotos já recortadas em quadrado (400, 560 e 720 px), decodificadas antes de entrar; `will-change` só durante a passagem; `contain: layout paint`; halos em três camadas fora do SVG.
- `content-visibility: auto` não foi usado: com tão poucos cartões o ganho seria desprezível, e ele atrapalha a medição das âncoras e das cenas.

## B-6 Movimento ligado à rolagem 💡
Ideias e custos em `REDESIGN-IDEIAS.md`; cenas e faixas em `MOTION-SYSTEM.md`.

**Tecnologia.** (A) Só CSS `animation-timeline`: roda fora da thread principal, mas não existe no Safari anterior ao 26 nem em todos os navegadores e não tem suavização. (B) Só GSAP: suaviza e funciona em todos, com custo na thread principal. **(C, escolhida)** GSAP + ScrollTrigger sob demanda para a coreografia (com `scrub`), e CSS para o parallax puro onde houver suporte.

**Momentos de destaque** (três): a rede que se acende no mapa, a carga do app e o símbolo no fechamento. Para o app: barra de carga ao lado dos passos (discreta demais no computador; ficou só no celular) contra **anel em volta do iPhone** (escolhido). Para o fechamento: contador de carga no rodapé (genérico) contra **o símbolo da marca se desenhando na borda** (escolhido).

**Seção fixada:** nenhuma.

**Gatilhos mais tarde:** revelações com o topo a 82% (antes 90%) e durações maiores.

**Fluidez.** A primeira versão das cenas engasgava com CPU 4×. Mudanças depois de medir: anel, cortina e linha dos síndicos só com `transform`; linhas da rede descobertas por um círculo; parallax em CSS; camadas só na cena visível; montagem das cenas em intervalos livres; cabeçalho sem desfoque. Resultado e limites no relatório.

## B-7.1 Inventário de cookies, scripts e terceiros
| O quê | Quando carrega | Guarda no navegador | Categoria |
|---|---|---|---|
| Hospedagem (GitHub Pages) | sempre | nada no navegador; o servidor registra o IP | necessário |
| Fontes, imagens, mapa | sempre (arquivos do próprio site) | nada | não se aplica |
| GSAP | depois da primeira pintura (arquivo do próprio site) | nada | não se aplica |
| Escolha de cookies | ao responder o aviso | `localStorage eletrix-consentimento` | necessário |
| Balão do WhatsApp | ao fechar | `sessionStorage eletrix-wa-balao` | necessário |
| FormSubmit (formsubmit.co) | só no envio do formulário | nada (pedido sem credenciais) | atendimento do pedido |
| Google Analytics 4 | só em produção, com ID **e** aceite de análise | `_ga`, `_ga_*` | análise |
| Meta Pixel | só em produção, com ID **e** aceite de marketing | `_fbp`, `_fbc` | marketing |
| Search Console | não é script (registro no DNS) | nada | não se aplica |
| WhatsApp, lojas, redirecionador do app, Instagram, Estadão | só ao clicar no link | nada por este site | não se aplica |

Hoje não há ID de Analytics nem de Pixel: o painel diz que essas categorias não estão ativas.

- **Aviso:** três botões idênticos; compacto, embaixo; no celular o botão do WhatsApp sobe e diminui, e o balão volta quando o aviso fecha. Aparece 0,9 s depois de a página montar.
- **Guarda:** data e versão; pergunta de novo em 12 meses ou se a versão mudar.
- **Consent Mode v2:** tudo negado por padrão; o script do Google só é pedido com o aceite de análise. Ao retirar, os sinais voltam a negado e os cookies são apagados.
- O aviso aparece também no ambiente de teste (o comportamento é o mesmo do lançamento).

## B-7.2 Política de privacidade
Tabela de cookies, bases legais atualizadas, ANPD, data de 29/11/2026. O encarregado (DPO) aparece como "a ser indicado": não inventei nome.

## B-7.3 Formulários
- **Caixa de consentimento removida.** Responder a um pedido de contato se apoia em procedimentos preliminares de contrato a pedido da pessoa (LGPD, art. 7º, V); a caixa acrescentava atrito sem mudar essa base. Ficou a linha com o link sob o botão. Alternativa descartada: manter a caixa. **Confirmar com advogado.**
- Antispam: campo-armadilha (já existia) e tempo mínimo de 3 s; o envio rápido demais mostra um aviso e passa no segundo clique, para não perder um contato real.
- Estados: enviando (com indicador), sucesso (recebe o foco; sem prazo prometido além do horário comercial já informado) e erro (dados mantidos, saída pelo WhatsApp, limite de 15 s).

## B-7.4 Auditoria "site de empresa grande"
Aplicado: 404 com desenho, busca dos destinos, início e WhatsApp; o atalho "Pular para o conteúdo" agora leva o foco; "voltar ao topo" (só ao subir, à esquerda); `Organization` + `LocalBusiness` com endereço, telefones e horários do suporte, logo em PNG; rodapé com quatro garantias já ditas no site e "Preferências de cookies"; impressão limpa; limite de tempo no formulário; eventos de conversão; política de referência. Conferido e mantido: migalhas com `BreadcrumbList` nas páginas internas, ícones e manifest, `noopener`, nada em `http`.

Fora, com motivo: teste de resultados avançados do Google (precisa do site publicado: fazer no lançamento); horário do escritório (não informado); página offline e instalação como aplicativo (sem ganho para este site); chat ao vivo e newsletter (não há operação para sustentar); outros idiomas.

---

# Rodada 6 (final, 29 e 30/11/2026)

## C-1 Foto do Eletrix Hub
- **Causa:** o GSAP arredonda para número inteiro o `stroke-dashoffset`, que aqui vai de 1 a 0. O traço ficava parado e saltava de uma vez no meio do caminho. O mesmo defeito atingia o símbolo do fechamento. Correção: `autoRound: false`.
- **Segunda causa:** a cena só terminava com o centro da foto a 42% da tela; na posição em que a pessoa para para olhar, a ponta de luz ficava estacionada no canto (o ponto do print). Agora termina com o topo da foto a 24% (28% no celular).
- **Camadas:** moldura parada (mede a rolagem), camada que chega com a rolagem (sobe e cresce de leve, para a entrada ser visível) e camada que se inclina com o mouse. A ponta e o halo passaram para a mesma linha do tempo do traço.

## C-2 Tela de bloqueio no app
- Ordem final: mapa, recarga, **tela de bloqueio**, estações, carteira, perfil.
- Barra de status: saíram a operadora, o silencioso e a bateria fraca; entraram os mesmos ícones das outras telas. Sem "9:41", porque o relógio grande da própria tela marca 10:42. O papel de parede foi refeito só nas caixas dos ícones. O conteúdo da tela não mudou.

## C-3 Menu do celular
- **Causa reproduzida:** um toque no menu antes de o JavaScript carregar era descartado, em qualquer página. Em `/contato/` a foto de fundo ainda pedia prioridade alta e disputava a conexão com os scripts. Agora o toque fica anotado (o botão pulsa) e a gaveta abre assim que a página assume; a foto de fundo perdeu a prioridade.
- **Proteção para o iPhone (não reproduzida em emulação):** o menu abre quando o dedo sai da tela, sem depender do clique sintetizado; abrir o menu tira o foco do campo (fecha o teclado); ao sair do formulário, a página se reacomoda, porque o Safari pode deixar o cabeçalho deslocado da área de toque depois do teclado.

## C-4 "Qual é o seu caso?"
- Abaixo de 640 px as fotos passaram de 4:3 para 8:5 (17% mais baixas).
- Foto nova do síndico sem corte; 56 px da parede foram espelhados à esquerda para a primeira placa não encostar na borda.

## C-5 Carrossel de prédios 💡
- **Alternativa A, Embla Carousel (sob demanda):** pronta, com inércia e laço; cerca de 7 KB, mas o laço exige os 15 cartões no HTML e a profundidade seria um complemento por cima.
- **Alternativa B, código próprio (escolhida):** um número só (a posição) define lugar, escala, escurecimento, legenda e brilho de cada cartão; mola criticamente amortecida que parte com a velocidade do gesto (inércia e encaixe no mesmo movimento); 9 cartões no HTML; sem dependência nova.
- Cartões quadrados mantidos (a foto do Pinheiros Corporate tem só 300 × 240 px; um formato em pé a cortaria ainda mais). Ela foi ampliada uma única vez, ao dobro, com filtro melhor que o do navegador.
- Central com 76% da largura no celular; no computador, até 480 px. Vizinhos a 78% do tamanho, mais escuros e atrás.
- A passagem automática volta 2,5 s depois do gesto (mais os 3 s do intervalo). **A pausa com o mouse parado em cima saiu:** não estava na lista de pausas pedida e fazia o carrossel parecer travado. Continuam o botão de pausa, o foco do teclado, a aba escondida e fora da tela.
- No celular as setas ficam só para teclado e leitor de tela; quem troca é o arraste (as bolinhas informam).

## C-6 Descrições na gaveta
- Nome em destaque e a descrição embaixo, menor (13 px) e em cinza azulado. No mega menu: "Recarga tarifada para corporativos e shoppings." e "Recarga coletiva para residenciais e hotéis."

## C-7 "g" de "vaga"
- O título ganhou 0,2 em de folga embaixo, devolvida por margem negativa. Tamanho, quebras e posição iguais. Funciona também no Safari, que não conhece `overflow-clip-margin`.

## C-8 Hero no celular
- Abaixo de 640 px o título e os botões descem a altura da linha economizada (20,9 px); o véu escuro desce junto, para aparecer mais da foto. Números e foto não se moveram.
- Para caber em uma linha, só essa frase encolhe em telas estreitas: 14,0 px em 360, 14,7 px em 375, 15,2 px (original) a partir de 390.
- Entre 640 e 1023 px a frase também quebrava; com o texto novo cabe em uma linha.

## C-9 Google
- **O arquivo do prompt vai só até o C-8: o texto do C-9 não chegou.** Fiz o que protege e melhora o site no Google, sem mudar nada visível:
  - a marca de verificação do Search Console que estava no site antigo foi mantida (sem ela a propriedade deixaria de ser verificada);
  - nome do site e nomes alternativos ("Eletrix Hub", "eletrix.mobi") nos dados estruturados;
  - ícone de 192 px declarado (o Google usa múltiplos de 48);
  - as páginas de redirecionamento dos endereços antigos deixaram de levar `noindex` em produção, para a relevância passar às novas;
  - `sitemap.xml`, `robots.txt` e canônicos em `https://eletrix.mobi`.

## C-5 Fluidez (medida depois da primeira versão)
Com o processador 4× mais lento, a primeira versão gastava o dobro por quadro no computador. Causas: `contain: layout paint` no carrossel (com as camadas dos cartões, dobrava o trabalho de cada quadro), véu e legenda redesenhados a cada quadro e cartões a mais. Correções: sem `contain: paint` (quem corta é a seção), camada própria só durante o movimento, estilo escrito só quando muda, 5 a 9 cartões conforme a largura e nenhum trabalho antes de o carrossel se aproximar.

## Revisão final
- Campinas e Curitiba diziam "estações em a região"; o Rio dizia "em Rio de Janeiro" e "sobre Rio de Janeiro".
- Foto do morador no celular: com a moldura mais baixa, o topo da caixa Eletrix era cortado. O celular usa um enquadramento próprio (a foto inteira, sem a ampliação do deslizamento); o computador não mudou.

## Lançamento
- **Depoimentos provisórios fora do eletrix.mobi.** São textos criados para desenhar a seção; no site oficial pareceriam depoimentos reais. Continuam no ambiente local de teste.
- **Formulário:** mantido o FormSubmit (não depende de chave). Se o envio falhar, por exemplo antes da ativação, a pessoa envia os dados já preenchidos pelo WhatsApp comercial ou por e-mail para adm@eletrix5.com.br. O Resend foi descartado: exige uma chave e um servidor, que o site estático não tem.
- **Endereços do site antigo:** além dos quatro do mapa do site, o código do Lovable tinha `/carregadores-tarifados`, `/portfolio`, `/solucoes`, `/cases` e `/eletrix5`. Todos ganharam redirecionamento.
- **Política de privacidade:** a frase "encarregado a ser indicado" deu lugar ao canal de atendimento, sem inventar um nome.
- **Sem Google Analytics e sem Pixel,** como pedido; o aviso de cookies funciona e o fluxo de deploy já lê as variáveis `NEXT_PUBLIC_GA4_ID` e `NEXT_PUBLIC_META_PIXEL_ID`.

# Rodada 7

## D-2 Menu do celular
**Causas reproduzidas** (no código da rodada 6, ver `qa/rodada-7/menu-taxa-antes-e-depois.json`):
1. **O menu dependia do React.** Antes de o site assumir a página (2 a 7 s com rede e processador lentos), o toque só era anotado; a gaveta abria no fim do carregamento, no momento mais ocupado, sem movimento. A pessoa tocava de novo.
2. **Toque no instante em que o React assumia a página** era desfeito: o efeito que fecha o menu ao trocar de página rodava depois.
3. **Toque durante a troca de página** abria a gaveta e a chegada da página nova a fechava sozinha.
4. **Dedo que escorrega** mais de 12 px (ou que o navegador lia como começo de rolagem) era ignorado.
5. **Sem preparação para a animação:** abrir a gaveta, travar a página e iniciar a transição aconteciam no mesmo quadro.

**Alternativas avaliadas:** (a) `popover` ou caixa de seleção só com HTML e CSS: funciona sem JavaScript, mas a animação de entrada depende de recursos que iPhones com iOS antigo não têm, e o teclado e o arraste continuariam precisando de código; (b) **controle em JavaScript puro, escrito no `<head>` (escolhido):** vale desde o primeiro quadro, não depende de nenhum arquivo e é o único dono do estado da gaveta.

- Abertura em dois passos: gaveta visível fora da tela e página travada; dois quadros depois, `data-open="true"`.
- O botão usa `touch-action: none` e a área de toque passa um pouco do desenho.
- Toques repetidos de quem está impaciente não fecham o que acabou de abrir (400 ms de carência no X e na fresta).
- A troca de página não fecha mais o menu: quem fecha é o toque em um link da gaveta e o botão voltar.
- O Safari do iPhone não gera clique em uma área comum: a fresta fecha pelo próprio toque.
- O toque no menu não dispara mais o carregamento do motor de animações da home.

## D-3 Painel de gestão: conceitos avaliados
| # | Conceito | O que a pessoa vê | A favor | Contra |
|---|---|---|---|---|
| 1 | **Rolagem no monitor** (ideia base) | Notebook parado; as telas passam de baixo para cima | Claro e leve | Sozinho, impressiona pouco |
| 2 | **Abre, liga e mostra** | A tampa sobe em perspectiva, a tela acende, o painel rola por dentro com a página, as peças de cada tela entram na sua vez e os números saltam para fora | Conta a história inteira em um gesto; tudo em `transform` e `opacity` | Pede um trecho parado e telas recriadas |
| 3 | **Sala de controle** | Monitor grande cercado de widgets ligados por linhas de luz | Muito cheio de energia | Poluído; as linhas roubam a leitura; ruim no celular |
| 4 | **Passa a bola** | Um pulso sai do iPhone e entra no notebook, que registra a recarga | Liga as duas seções | O percurso entre seções quebra conforme a altura da tela |
| 5 | **Vista explodida** | A tela se separa em camadas 3D (mapa, cartões, gráficos) e se remonta | Espetacular | Parece efeito, não produto; texto ilegível em movimento; pesado |
| 6 | **Mergulho na tela** | A câmera entra na tela até o painel ocupar a janela e depois recua | Imersivo | Escala grande de texto borra; no celular vira só zoom |

**Escolhido: o 2, somando o 1 (rolagem dentro da tela), os destaques do 3 (sem as linhas) e o essencial do 4:** em vez de um pulso atravessando as seções, o mapa mostra o aviso "Recarga iniciada pelo app", que liga o app da seção anterior ao painel em qualquer tamanho de tela.

## D-3 Decisões
- **Telas recriadas em HTML e SVG** (`src/lib/painel/`), com a disposição e as cores das capturas. Nítidas em qualquer densidade, com barras, pins e linhas animados de verdade. As capturas originais não entram no site.
- **Dados ilustrativos coerentes:** 8 estações (2 ocupadas, 25%), 165 recargas e 2.091 kWh em 28 dias; gráficos, permanência, horários e autonomia somam entre si. A nota "Telas com dados ilustrativos" fica na seção. Nenhum desses números aparece em outro lugar do site.
- **Nomes:** coluna "Conta" removida (trazia nomes de clientes); usuário trocado por "Administração"; estações com os mesmos nomes fictícios no mapa, na lista de eventos e na tabela. Mapa desenhado à mão, sem imagem nem marca de terceiros.
- **"Relatórios para download"** vem dos botões "Relatório" e "Download Excel" da tela de estações. "Repasses" ficou de fora: não aparece nas telas. "Mediante solicitação" repete o que o item "Dados em painel" já dizia.
- **Trecho parado com `position: sticky`** (130 telas-% no celular, 180 no computador), sem alterar a rolagem. É a única exceção à regra "nenhuma seção fixada" da rodada 5, autorizada por este prompt. Em telas com menos de 561 px de altura (celular deitado) e com movimento reduzido, a seção fica parada e os quatro itens trocam a tela.
- **Celular:** o aparelho é um tablet em pé, com uma montagem própria das três telas (letras maiores, abas no topo), e os destaques ficam abaixo dele.
- **Menu:** "Painel de gestão" entrou em **Operações** (Estações, Portfólio, Painel). Em Soluções, a coluna de comércio já tem quatro produtos, e o painel não é um produto à parte.
- **Peso:** o HTML traz só a moldura e os textos; as telas (um módulo à parte) são baixadas quando a seção se aproxima; o GSAP continua sob demanda.

## Correção B500 e Citadel (07/12/2026)
- O cartão "B500" mostrava o **Citadel**. O B500 passou a usar a foto da torre com a faixa vermelha, e o Citadel ganhou cartão próprio.
- **Ordem do carrossel:** o B500 segue em 3º; o Citadel entra em 12º, depois do BFL1355 e antes do Thera Corporate. São 16 prédios.
- **Enquadramento:** o B500 usa 50% 50% (a foto é horizontal, então no cartão quadrado só o eixo horizontal muda o recorte, e a torre cabe inteira na largura); o Citadel mantém 50% 25%.
- O slug `berrini-500` foi mantido.

## Rodada 8: estrutura para o Google (07/12/2026)
- **Horário do WhatsApp de suporte:** mantido 8h–22h (correção sua de 01/12). O prompt citava 8h–20h. Confirmar.
- **LinkedIn fora do `sameAs`:** há duas URLs diferentes sem confirmação.
- **Dados da empresa:** continuam em `src/config/site.ts`, que já era a fonte única.
- **Menu:** "Soluções", "App" e "Operações" seguem como botões que abrem painel; cada subitem é um link real, agora presente no HTML estático (antes o painel do computador só existia depois do clique).
- **Painel de gestão, Estações e Portfólio** não têm página própria (e não foram recriadas): seguem levando à seção da home.
- **"Fale com a Eletrix"** continua levando o contexto da página em parâmetros; a canônica é sempre `/contato/`.
- **Títulos dos perfis no menu** viraram links (sublinhado só no hover).
- **Rent e Troca de operador** em "Qual é o seu caso?" agora levam às páginas, não ao formulário.
- **Título do Hub** com 68 caracteres, como pedido. Os demais têm até 60.
- **H1 da instalação na vaga** mantido (texto de marketing aprovado).
- **Dados estruturados:** `Service` sem preço (saiu o preço do laudo); `alternateName` = Eletrix5 e eletrix.mobi.
- **Central de dúvidas:** os grupos ficam em `/guias/<grupo>/` e os artigos continuam em `/guias/<artigo>/` (URLs antigas intactas). Nada disso no menu principal.
- **26 artigos novos** (o pedido era 25): "como usar um eletroposto" e os temas de primeiros passos fecharam seis nesse grupo.
- **Páginas ligadas sem estar na lista de serviços:** white label e suporte também ganharam o bloco "Dúvidas sobre…".
- **Artigos antigos** (5) não foram reescritos; ganharam autor, "Leia também" e o link do grupo. Quatro têm menos de 800 palavras.
- **Leis e normas:** só Lei 18.403/2026, Portaria CCB-003/970/2026 e, para os modos de recarga, a classificação da IEC 61851-1. ANEEL não foi citada (a página oficial não pôde ser conferida). Preços de exemplo em artigos são marcados como hipotéticos.
- **`seo:check` roda depois do build** (lê `out/`), também no deploy.
- **404:** o atalho "Guias e dúvidas" passou a se chamar "Central de dúvidas" (nome da página).
