# PROMPT — RODADA 4: AJUSTES FINOS + MOTION DESIGN DE NÍVEL ESTÚDIO

> Execução longa e autônoma, durante a noite. **Leia este arquivo inteiro antes de tocar em qualquer arquivo.**
> Idioma do site, dos commits e dos relatórios: português do Brasil.
> O Michel gostou muito da rodada 3 ("me surpreendeu"). Agora é lapidar: corrigir os detalhes abaixo e elevar o movimento e as interações do site ao nível de um estúdio de elite. **Não quebre o que está bom.**

---

## 0. COMO TRABALHAR

### 0.1 Vá até o fim
- **Não pare e não faça perguntas.** Na dúvida, escolha o que deixa o site mais profissional, registre a decisão em `REDESIGN-DECISOES.md` e siga.
- Só termine quando **todos os itens A-1 a A-22 e a Parte M (motion design)** estiverem feitos (ou registrados como pendência real, com motivo) e a validação da seção 4 tiver rodado.
- Travou (3 tentativas sem resolver, recurso externo fora do ar)? Registre em `REDESIGN-PENDENCIAS.md`, passe para o próximo e volte no fim.
- Use a lista de tarefas, um item por correção.

### 0.2 Pense de verdade
- **Antes de cada item, pense a fundo (ultrathink):** qual é a intenção do Michel, como um estúdio de ponta resolveria, 2–3 caminhos possíveis, qual é o melhor. Só então implemente.
- Itens marcados com 💡 têm liberdade criativa: registre no mínimo 2 alternativas em `REDESIGN-DECISOES.md`, escolha uma e diga por quê.
- Depois de cada item: **abra no navegador, tire screenshot (mobile e desktop) e critique** como um diretor de arte exigente. Corrija e repita até ficar impecável.

### 0.3 Contexto que continua valendo
- Leia antes: `CLAUDE.md`, `PROMPT-REDESIGN-SITE-ELETRIX.md` (prompt mestre), `PROMPT-RODADA-3.md`, `REDESIGN-DECISOES.md`, `REDESIGN-PENDENCIAS.md`, `RODADA-3-RELATORIO.md`.
- **Tudo do prompt mestre e da rodada 3 continua valendo** (regras de texto, WCAG 2.2 AA, `prefers-reduced-motion`, performance, mobile e desktop pensados separadamente, anti-padrões de IA, nada de preço da IT-41, nada de movE, nada de nota das lojas, "Guias" fora do menu, pré-seleção de perfil/interesse em todo link para `/contato/`, dados de contato e números da rodada 3). **Onde este prompt contradiz os anteriores, vale este.**
- **Materiais novos:** `_materiais/rodada-4/` (tabela na seção 1). As imagens entram no site **só pelo pipeline** `scripts/optimize-images.mjs` (adicione as entradas e rode `npm run images`). `_materiais/` não é commitado.

### 0.4 Git
1. `git status`, `git pull`, crie a branch `rodada-4` a partir da `main`.
2. Commits pequenos, um por item (ex.: `A-9: cobrinha de LED em loop contínuo, sem pausa`).
3. Ao final: `git push -u origin rodada-4`. **Não faça merge na `main` e não publique.** O Michel aprova antes.
4. Nunca `push --force`, nunca reescrever histórico.

---

## 1. MATERIAIS NOVOS (`_materiais/rodada-4/`)

| Arquivo | O que é | Onde usar |
|---|---|---|
| `01_icone-app-eletrix_favicon-e-compartilhamento.png` | Ícone do app Eletrix (símbolo azul e branco em quadrado escuro arredondado) | Favicon e imagem de compartilhamento (A-1). Tem fundo branco em volta do quadrado: recorte/remova esse fundo. |
| `02_vaga-privativa_carregador-preto-com-placas.png` | Carregador preto com LED azul, caixa Eletrix em cima e as duas placas S.A.V.E. ao lado | Foto da nova seção de vaga privativa + compra de carregador (A-2) |
| `03_it41_1-carregador-adequado.png` | Carregador azul com placas dos dois lados | Seção IT-41, imagem 1: **carregador adequado** (A-3) |
| `04_it41_2-quadro-de-alimentacao-sinalizado.png` | Quadro de distribuição com placa "Quadro de Distribuição — Recarga de veículos elétricos" | Seção IT-41, imagem 2: **quadro de alimentação sinalizado** |
| `05_it41_3-botao-emergencia-pavimento.png` | Botão vermelho de emergência na parede com placa S.A.V.E., ao lado do corredor | Seção IT-41, imagem 3: **botão de emergência do pavimento** |
| `06_it41_4-botao-emergencia-individual.png` | Caixa Eletrix com botão de emergência na lateral | Seção IT-41, imagem 4: **botão de emergência individual por equipamento** |
| `07_qual-o-seu-caso_morador.png` | Carregador azul-marinho "S4 PRO" com placas ao lado | Nova foto do card **Morador** em "Qual é o seu caso?" (A-12) |
| `08_app_1-mapa_PRINCIPAL.png` | Print do app: mapa de estações | Carrossel do mockup do app, **sempre o primeiro** (A-15) |
| `09_app_2-acompanhamento-da-recarga.png` | Print do app: acompanhamento da recarga | Carrossel do app |
| `10_app_3-lista-de-estacoes.png` | Print do app: lista de estações | Carrossel do app |
| `11_app_4-carteira.png` | Print do app: carteira | Carrossel do app |
| `12_app_5-perfil.png` | Print do app: perfil | Carrossel do app |
| `13_thera-corporate_foto-nova.png` | Foto nova do Thera Corporate (prédio de vidro, céu azul) | Substitui a foto atual do Thera Corporate no carrossel de prédios (A-16) |

Prints do app: corte a barra de status do iPhone (hora, bateria) se ficar melhor dentro do mockup, que já tem a própria. Não altere o conteúdo dos prints.

---

## 2. CORREÇÕES (A-1 a A-22)

### A-1. Favicon e imagem de compartilhamento
- **Favicon** (ícone da aba do navegador no computador) = o ícone do app (`01_...`). Gere todos os tamanhos: `favicon.ico` (16/32/48), `favicon.svg` ou PNG 32 px, `apple-touch-icon.png` 180 px, ícones 192 e 512 px no manifest. O ícone tem que continuar nítido em 16 px (teste ampliado; se o símbolo virar borrão em 16 px, faça uma versão simplificada só do símbolo para os tamanhos pequenos).
- **Imagem de compartilhamento (Open Graph / Twitter card, 1200×630)** — aparece quando o link do site é compartilhado no WhatsApp, LinkedIn, Instagram, iMessage etc.:
  - **Ícone do app pequeno à esquerda** e, à direita, a frase principal: **"Rede de recarga para carros elétricos. Do prédio à sua vaga."**
  - Fundo escuro da marca, tipografia do site, bem diagramado, legível também na miniatura pequena do WhatsApp.
  - Atualize `npm run og`, as meta tags (`og:image`, `og:image:width/height`, `og:title`, `og:description`, `twitter:card=summary_large_image`) em todas as páginas que usam a imagem padrão.
  - Teste a imagem renderizada (abra o PNG gerado e confira).

### A-2. Nova seção na home: vaga privativa + compra do carregador
Hoje "Instalação em vaga privativa" no menu Soluções leva para outra página. Crie **uma seção na home**, limpa, curta e fácil, que junte a instalação na vaga com a compra do carregador.
- **Foto:** `02_vaga-privativa_carregador-preto-com-placas.png` (o carregador com as duas placas ao lado), bem enquadrada.
- **Conteúdo (pouco texto):**
  - **Carregador:** a partir de **R$ 2.799** (sem tabela de modelos, sem ficha técnica longa; pode citar as marcas WEG, Intelbras e Livoltek e a garantia Eletrix de 2 anos em uma linha, se couber bem).
  - **Como funciona a instalação:** o carregador é ligado ao quadro/medidor do próprio morador e **a energia vai na conta de luz dele**.
  - **Visita técnica:** antes é preciso uma visita para **medir o caminho do quadro até a vaga** (o site atual já diz que a visita é gratuita — mantenha essa informação se ela já estiver no site).
  - Pode ser em 3 passos curtos (ex.: visita técnica → instalação → pronto, a recarga entra na sua conta de luz). Aqui é sequência de verdade, então numerar faz sentido.
- **Botão "Agendar visita"** (com cor) → `/contato/` com perfil morador e interesse instalação na vaga pré-selecionados.
- Dê um `id` (ex.: `#vaga`) e leve para cá: "Instalação em vaga privativa" e "Carregadores" do menu Soluções, e o subitem equivalente em "Qual é o seu caso?" (A-11).
- A página antiga de instalação residencial **continua existindo** (é importante para o Google), só deixa de ser o destino do menu. Confira se ela não contradiz a seção nova.
- 💡 Composição: proponha 2 layouts (desktop e mobile) e escolha. Não é para virar um bloco de e-commerce. É uma seção elegante, de empresa grande.

### A-3. Nova seção na home: Adequação à IT-41 do Corpo de Bombeiros
- Explique **de forma breve e clara** o que é a norma: a IT-41 do Corpo de Bombeiros de São Paulo define como a recarga de carros elétricos precisa ser instalada nos prédios para ser segura e regular (base para o AVCB). Use como fonte o que já existe no projeto (página `/adequacao-it-41/` e o guia da IT-41) para não escrever nada errado. **Sem preço.**
- **Mostre os itens com as 4 fotos, cada uma com legenda dizendo o que é:**
  1. **Carregador adequado** — `03_...`
  2. **Quadro de alimentação sinalizado** — `04_...`
  3. **Botão de emergência do pavimento** — `05_...`
  4. **Botão de emergência individual por equipamento** — `06_...`
- A interligação com o alarme de incêndio fica a cargo de cada empreendimento; a Eletrix deixa tudo pronto para isso. Cite em no máximo uma linha discreta (ou numa nota pequena), sem dar destaque.
- **Botão "Pedir orçamento da adequação"** (com cor) → `/contato/` com interesse "Adequação à norma IT-41" pré-selecionado.
- `id` sugerido: `#it-41`. Leve para cá: "Adequação à IT-41" no menu Soluções (coluna Síndico e gestor **e** coluna Comércio, empresa e condomínio, ver A-4), o link do hero sobre a norma e os subitens de "Qual é o seu caso?" (A-11).
- 💡 As 4 fotos podem virar uma grade com legendas, uma faixa horizontal, ou uma composição em que cada foto aparece ao lado da explicação do item. Escolha a mais clara e mais bonita. Mobile pensado à parte (ex.: rolagem horizontal com as 4 fotos).
- A página `/adequacao-it-41/` continua existindo para o Google.

### A-4. Menu Soluções: novos destinos
| Item do menu | Destino novo |
|---|---|
| Morador → Instalação em vaga privativa | Seção nova da home `#vaga` (A-2) |
| Morador → Carregadores | Seção nova da home `#vaga` (A-2) |
| Síndico e gestor → Laudo de demanda de energia | Seção "Para síndicos e gestores: medir, preparar, controlar e regularizar" da home |
| Síndico e gestor → Infraestrutura seca | Mesma seção dos síndicos |
| Síndico e gestor → Controle de demanda | Mesma seção dos síndicos |
| Síndico e gestor → Adequação à IT-41 | Seção nova `#it-41` (A-3) |
| Comércio, empresa e condomínio → Eletrix Hub | Seção Eletrix Hub da home |
| Card "Em destaque — Eletrix Hub" | Seção Eletrix Hub da home |
| Comércio, empresa e condomínio → Eletrix Rent | `/contato/` com interesse Eletrix Rent pré-selecionado |
| Comércio, empresa e condomínio → Troca de operador | `/contato/` com interesse Troca de operador pré-selecionado |
| **Novo item** Comércio, empresa e condomínio → **Adequação à IT-41** | Seção nova `#it-41` (A-3) |

- Âncoras com rolagem suave, `scroll-margin-top` compensando o header e, quando o usuário está em outra página, indo para `/#ancora`. Feche o mega menu (e o menu mobile) ao clicar.
- Mesma estrutura no menu mobile.

### A-5. Menu mobile: gaveta lateral de 85%
- Hoje o menu abre cobrindo a tela inteira. Agora ele **desliza da lateral** e ocupa **85% da largura**, deixando uma **fresta de 15%** do site visível (com um véu escuro por cima).
- **Tocar na fresta fecha o menu** (além do X e do Esc). Arrastar a gaveta para o lado também pode fechar, mas não pode ser o único jeito.
- Os botões **Baixe o App, Suporte e Fale com a Eletrix** dentro do menu ficam **menores** (continuam fáceis de tocar, mínimo 44 px de altura, mas sem ocupar metade da gaveta).
- Mantenha tudo que já funciona: foco preso dentro, rolagem interna, travamento do fundo sem bug, safe area, `100dvh`. Animação de entrada e saída curta e com mola suave (ver Parte M), sem travar.

### A-6. Faixa de parceiros da home: ninguém para o movimento
- A faixa **não para em nenhuma situação**: nem ao passar o mouse, nem ao clicar, nem ao tocar, nem ao focar. Remova qualquer pausa que ainda exista (CSS `:hover`/`:focus-within`/`:active` com `animation-play-state`, scripts de pausa por toque/clique).
- Isso vale para a faixa da home. Na página `/parceiros/`, use o mesmo comportamento, por consistência (registre).

### A-7. Faixa de parceiros de ponta a ponta + logos maiores
- Os logos devem **sair por uma borda da tela e entrar pela outra**, no celular e no computador. Hoje a faixa está presa a um container e/ou com máscara de esmaecimento nas bordas, o que dá a impressão de "limitação que ofusca". **Faixa full-bleed (100% da largura da janela)**, sem container limitando e sem fade escondendo os logos nas pontas.
- **Logos um pouco maiores** do que estão hoje (cerca de 15–20%), mantendo a normalização de peso visual entre eles.
- Sem barra de rolagem horizontal na página por causa da faixa (`overflow-x: clip` no lugar certo).

### A-8. Balão do WhatsApp sempre visível
- O balão "Como podemos ajudar?" (ou a frase atual) **fica sempre visível** ao lado do botão do WhatsApp, em todas as páginas, sem sumir sozinho.
- **Só some se a pessoa clicar no X** do balão. Depois de fechado, continua fechado na sessão (`sessionStorage` com try/catch). O botão verde continua sempre lá.
- Confira que o balão não cobre botões, o formulário nem o menu, no celular e no computador.

### A-9. A "cobrinha" de LED do hero: loop contínuo, 100% do tempo
- O Michel achou **perfeita**. Só um ajuste: quando ela termina o percurso, fica **2–3 segundos sem nada passando**. Ele quer que ela **passe o tempo todo**, sem pausa, de forma fluida.
- **Mude só o tempo do loop.** Mesmo formato, mesmo tamanho, mesma cor, mesmo brilho, mesmo trajeto, mesma velocidade. Remova o intervalo morto (keyframes com trecho parado, `animation-delay` entre ciclos, timeout no JS, `dashoffset` parado no fim) e faça o fim de um ciclo emendar no começo do próximo sem salto.
- Se o percurso tiver vários trechos separados, garanta que sempre haja luz passando em algum lugar.
- **Cuidado para não mexer em mais nada.** Compare screenshots e uma gravação curta antes e depois: a única diferença deve ser a ausência da pausa.

### A-10. Hero no celular: subir um pouco para os números aparecerem
- No celular, os números (+300 estações etc.) ficam fora da primeira tela, e a contagem acontece sem ninguém ver.
- **Suba um pouco** o conteúdo do hero no mobile (título, botões, link, números), para que **os números apareçam na primeira tela**, mesmo que na parte de baixo. Suba só o necessário, não muito.
- Teste em 360×640, 375×667, 390×844, 412×915 e 430×932, com a barra do navegador visível. Em telas muito baixas (640 px), os números podem aparecer parcialmente; nas comuns (≥ 740 px de altura), devem aparecer inteiros.
- A contagem deve começar quando os números estiverem visíveis.

### A-11. "Qual é o seu caso?": subitens com os mesmos destinos do menu
- Os subitens de cada card (Instalação em vaga privativa, Laudo de demanda, Infraestrutura seca, Controle de demanda, Adequação à IT-41, Eletrix Hub, Eletrix Rent…) vão para **os mesmos destinos da tabela do A-4**.
- **Adicione "Adequação à IT-41"** no card **Comércio, empresa e condomínio** → `#it-41`.
- Troque o texto **"Pedir visita técnica"** por **"Quero um orçamento"** (destino continua o `/contato/` com o perfil pré-selecionado).

### A-12. Foto do card Morador
- Troque a foto do card **Morador** por `07_qual-o-seu-caso_morador.png` (carregador azul-marinho S4 PRO com as placas). Centralize no carregador, com as placas aparecendo, mesmo tratamento das outras duas fotos.

### A-13. Seção Eletrix Hub: diferenciais curtos e ícones azuis
- Troque os diferenciais por títulos **curtos**, exatamente estes:
  - **Sem mensalidade**
  - **A qualquer momento**
  - **Com bônus ao local**
  - **SLA de 12 horas**
  - **Dados em painel**
  - **Recarga via app**
- Se houver linha de apoio embaixo de cada um, deixe curtíssima (ou tire, se ficar melhor). O conteúdo deve continuar coerente com o modelo do Hub (comodato, a Eletrix opera e remunera o local).
- **Ícones em azul da marca (#10B7FF)**, todos no mesmo estilo e tamanho.

### A-14. Transição Eletrix Hub → App no computador
- No celular, a transição ficou ótima. **Não mexa no mobile.**
- No computador, o mockup do celular está **quase grudado na imagem** da seção do Hub. Ajuste: a **base do celular fica alinhada com a linha do "Baixe o app"** (o texto/botão da seção do app) e só **um pouco** do celular avança sobre a parte escura da seção do Hub. Mantenha a intenção do celular "saindo" de uma seção para a outra, só que equilibrado e bonito.
- Confira em 1024, 1280, 1440 e 1920 px.

### A-15. Mockup do app: carrossel de prints 3D, de nível profissional 💡
Esta é a peça de maior esforço desta rodada. O Michel sabe que é complexo e quer que fique **perfeito**.
- **5 prints** (`08` a `12`). **O mapa (`08`) é sempre o primeiro.** Ordem sugerida: mapa → acompanhamento da recarga → lista de estações → carteira → perfil.
- **Composição:** um print **na frente, em destaque**, dentro do mockup do iPhone (a moldura que já existe); **os outros 2 atrás**, um de cada lado, menores, mais recuados, com menos destaque (escurecidos/levemente desfocados, quase sem dar para ler). Profundidade real (perspectiva, escala, sombra), não só três imagens lado a lado.
- **Troca automática a cada 3 segundos**, com uma transição fluida: o de trás avança para frente, o da frente recua, o próximo surge atrás. Movimento com mola/easing natural, sem pulos, a 60 fps.
- **Também manual:** setas, bolinhas (cinza, a atual em azul) e **arrastar/deslizar** no celular e com o mouse. Teclado (setas) quando focado.
- **Pausa** quando a seção sai da tela, quando a aba não está visível e enquanto a pessoa está arrastando. Retoma depois.
- `prefers-reduced-motion`: sem troca automática; troca manual com transição simples (fade).
- Leitores de tela: região com `aria-roledescription="carrossel"`, cada print com texto alternativo ("Tela do mapa de estações do app Eletrix" etc.), anúncio discreto da tela atual.
- Imagens otimizadas (o primeiro print carrega junto com a seção; os outros, logo depois). Sem layout shift.
- 💡 Estude referências de "coverflow" e "stacked cards" de produtos premium (Apple, Stripe, Linear) e das bibliotecas da Parte M. Proponha 2 coreografias em `REDESIGN-DECISOES.md`, implemente a melhor e grave uma sequência de frames para validar.

### A-16. "Portfólio": menu + carrossel de prédios
- **Novo item "Portfólio" no menu principal** (desktop e mobile) que rola até o carrossel de prédios da rede ("Onde a Eletrix opera" / endereços da rede). Âncora tipo `#portfolio`, com rolagem suave. Encaixe no header sem apertar entre 1024 e 1280 px.
- **Controles do carrossel no computador:** botões de **voltar e avançar embaixo das imagens**; entre os dois botões, **bolinhas cinzas** como contador; a bolinha da posição atual fica **azul**. Mais elegante que o contador atual.
- **A transição está travada.** Deixe a troca fluida e suave (deslocamento com easing natural, sem engasgo), tanto na automática quanto na manual.
- **Thera Corporate:** troque a foto pela nova (`13_thera-corporate_foto-nova.png`), com o mesmo tratamento das outras.
- Mantenha o que já funciona: infinito, a cada 3 s, arrastar no celular, pausa quando sai da tela.

### A-17. "Por que a Eletrix" no celular: foto menor
- Só no celular: a foto ocupa espaço demais e apaga o resto da seção. Reduza a altura da foto (ex.: proporção mais baixa, 16:10 ou 4:3) para que o conteúdo da seção ganhe protagonismo. **Não mexa no desktop.**

### A-18. Matéria do Estadão: tirar o rosto desfocado
- Na imagem da matéria do Estadão, o rosto do Michel foi desfocado. Agora **tire o rosto de vez**: recorte a imagem para que o retrato não apareça (ou substitua essa área de forma limpa). Não pode sobrar nem o borrão. Confira na home e em `/imprensa/`.

### A-19. Página Sobre: mais forte
- Está fraca. Reforce a página inteira:
  - **Foto de abertura melhor**, com **vários carregadores**, que mostre tamanho e imponência (ex.: a garagem com vários carregadores `eletrix_hub_garagem` ou a dos orelhões; escolha a mais impactante entre as fotos reais do projeto).
  - **Tire os parceiros desta página.** No lugar, um botão discreto **"Ver parceiros"** → `/parceiros/`.
  - Mantenha as informações que já estão lá (fora os parceiros), mas com melhor hierarquia, ritmo e composição. Use os números da rede, a linha do tempo (se existir) e fotos reais. Nada de texto corrido longo.
  - Sem rosto do Michel.

### A-20. Fim dos fundos azul-clarinhos 💡 (pense melhor)
- O Michel **não gosta** das seções com fundo azul-claro na home (ex.: "Qual é o seu caso?"). Acha o tom "morto" e feio, mesmo que destaque os cards.
- **Repense o sistema de fundos da home inteira** usando a Skill Frontend Design (Anexo A do prompt mestre) e as referências do prompt mestre e da Parte M. Objetivo: ritmo de cor com intenção e vida, sem voltar ao "site todo branco" que ele rejeitou na primeira rodada.
- Caminhos para avaliar (registre pelo menos 3 em `REDESIGN-DECISOES.md`, com screenshot de cada um aplicado em "Qual é o seu caso?"):
  - Alternância entre branco puro/quase branco neutro e seções escuras da marca (azul-marinho profundo), com o azul #10B7FF só em detalhes e botões.
  - Seções claras neutras com profundidade (sombra de luz, grão sutil, gradiente muito discreto) em vez de tinta azul chapada.
  - Cards escuros sobre fundo claro, ou cards claros sobre fundo escuro, para criar contraste e vida.
  - Fotografia real como fundo em seções-chave, com tratamento escuro.
- Escolha o sistema mais sofisticado, aplique na home inteira de forma consistente e confira a sequência completa de seções rolando a página (o ritmo entre uma seção e outra é o que importa).

### A-21. Fale com a Eletrix: destinos e pré-seleção
- Confira que todos os botões desta rodada que levam ao `/contato/` (Agendar visita, Pedir orçamento da adequação, Eletrix Rent, Troca de operador, Quero um orçamento) chegam com o perfil/interesse certos pré-selecionados.

### A-22. Revisão geral de links e âncoras
- Depois de todas as mudanças, rode a checagem de links e clique em **todos** os itens do menu Soluções, do menu mobile, de "Qual é o seu caso?" e do rodapé, a partir da home e de uma página interna. Nenhum pode cair em lugar errado ou em seção cortada pelo header.

---

## 3. PARTE M — MOTION DESIGN, INTERAÇÕES E EFEITOS VISUAIS

O Michel quer que, além das correções, você **melhore totalmente** o site com Web Motion Design, UI/UX interativa, microinterações, efeitos visuais e desenvolvimento frontend criativo. Nas palavras dele: algo que pareça feito por **40 programadores e designers**, pensado nos mínimos detalhes. Leia as referências com muita atenção, entenda o que é aplicável e aplique onde deixar o site mais profissional.

> **Equilíbrio obrigatório:** "exageradamente perfeito" significa **acabamento perfeito**, não **excesso de efeito**. Um estúdio de elite usa movimento com intenção, coreografia e contenção. Todo efeito precisa ter propósito, não pode atrapalhar a leitura, a velocidade ou a acessibilidade, e não pode deixar o site com cara de template animado.

### Brief do Michel (texto original, aplicar integralmente)

Act as a world-class Creative Developer, Senior Motion Designer and Frontend Engineer specializing in premium digital experiences, with the design standards of Apple, Stripe, Linear, Tesla and Awwwards-winning websites.

Your mission is to audit and significantly elevate the motion design, animations, transitions and interactive experience of the existing website.

Do not redesign the website from scratch. Preserve its existing visual identity, colors, typography, branding, content, functionality and overall layout.

**1. Motion Design Audit** — Analyze the entire codebase and identify opportunities to improve:
- Hero section animations.
- Scroll-driven storytelling.
- Page transitions.
- Section entrances and exits.
- Typography reveals.
- Button microinteractions.
- Navigation interactions.
- Card hover effects.
- Image transitions.
- Background motion.
- Loading states.
- Interactive visual feedback.

**2. Premium Animation Implementation** — Where appropriate, implement:
- Cinematic scroll-driven animations.
- Smooth parallax effects with realistic depth.
- Staggered element reveals.
- Mask-based typography animations.
- Magnetic buttons with subtle movement.
- Spring-based microinteractions.
- Seamless section transitions.
- Progressive SVG path animations.
- Animated gradients and subtle lighting.
- Scroll-controlled product storytelling.
- Sophisticated image and card reveals.
- Fluid layout transitions.

Every animation must have a clear purpose and contribute to the overall user experience.

**3. Design Quality** — Avoid generic AI-generated website aesthetics. Do not apply identical fade-in animations to every section. Create a cohesive motion system with intentional choreography, carefully selected easing curves, natural acceleration and different timings according to each interaction. The experience should feel expensive, technological, sophisticated, fluid and professionally art-directed. Avoid excessive bouncing, distracting particles, unnecessary glowing effects and animations that compromise readability.

**4. Technical Requirements**
- Inspect the existing technology stack before adding dependencies.
- Use GSAP and ScrollTrigger for advanced scroll choreography when appropriate.
- Use Motion for React-based interactions when appropriate.
- Prefer native CSS for simple transitions.
- Use WebGL or Three.js only when they provide meaningful visual value.
- Target smooth 60 FPS performance where supported.
- Prioritize GPU-friendly transforms and opacity.
- Prevent cumulative layout shifts.
- Ensure full desktop and mobile responsiveness.
- Respect prefers-reduced-motion accessibility settings.
- Avoid unnecessary JavaScript execution and animation libraries.
- Preserve all existing business logic and functionality.

**5. Public Animation References** — Explore for inspiration and implementation patterns:
- https://motionprompts.dev/component/
- https://matinmonshizadeh.github.io/animation-handbook/
- https://buildmotions.com/prompts
- https://github.com/emilkowalski/skills
- https://github.com/greensock/gsap-skills
- https://github.com/Vivvidai/vividsites

Use these references selectively, adapting the animations to the existing brand rather than blindly copying their visual identity.

**6. Execution** — First, audit the entire website and establish a consistent motion design system. Then implement the improvements directly in the existing codebase. Test the animations across desktop and mobile devices, review their visual quality, identify performance bottlenecks and refine the implementation. Do not stop at recommendations. Deliver the actual improvements in production-ready code.

The final result should feel like a website developed by an elite creative development studio, not a generic AI-generated template.

### Como aplicar neste projeto (obrigatório)

**M-1. Leia as referências de verdade.** Abra cada link com WebFetch (e os repositórios do GitHub: README e arquivos de skill). Para cada referência, registre em `MOTION-SYSTEM.md`: o que você aproveitou, o que descartou e por quê. Se não conseguir abrir algum, diga no relatório. Não finja que leu.

**M-2. Auditoria primeiro.** Antes de codar, percorra o site inteiro (home e páginas principais, mobile e desktop) e liste em `MOTION-SYSTEM.md` cada ponto de movimento existente e cada oportunidade, com prioridade (alto impacto / médio / polimento). Inclua o que **não** deve ganhar animação.

**M-3. Sistema de movimento (tokens).** Defina e documente em `MOTION-SYSTEM.md` e no código (variáveis CSS e um módulo de constantes):
- **Durações** por tipo: microinteração (120–180 ms), elementos de UI (200–320 ms), entradas de seção (500–900 ms), coreografias de herói/scroll (mais longas, ligadas à rolagem).
- **Curvas de easing** nomeadas (ex.: saída suave para entradas, entrada-saída para transições, mola para elementos "físicos" como gaveta, carrossel, botão magnético). Nada de `ease` padrão em tudo.
- **Regras de coreografia:** ordem e defasagem (stagger) por tipo de conteúdo; direção do movimento coerente com a hierarquia; uma única "cena" forte por seção, não efeitos espalhados.
- **Regra de redução de movimento:** o que acontece em cada efeito com `prefers-reduced-motion: reduce` (normalmente: estado final direto, ou fade simples).

**M-4. Onde aplicar (ideias para avaliar, não checklist obrigatório).** Escolha o que for realmente bom para a Eletrix:
- **Hero:** entrada orquestrada uma única vez no carregamento (título com revelação por máscara, linha a linha; botões e números em seguida). A cobrinha de LED **não muda** (A-9). Um parallax muito sutil na foto ao rolar, se não pesar.
- **Tipografia:** revelação por máscara nos títulos principais de seção ao entrar na tela, com timings diferentes por nível de título. Não em todo texto.
- **Botões:** microinteração com mola (pressionar, soltar), estado de foco caprichado; **botões magnéticos sutis** só nos CTAs principais e **só com mouse** (nunca no toque).
- **Cards e fotos:** revelações com máscara/recorte (clip-path) e leve escala da imagem; hover com profundidade discreta no desktop.
- **Processo do síndico:** a linha que conecta Medir → Preparar → Controlar → Regularizar se **desenha conforme a rolagem** (animação progressiva de SVG), acendendo cada etapa.
- **Mapa:** pins aparecendo em sequência por região na primeira vez que o mapa entra na tela (depois o brilho pulsando de sempre).
- **Seção IT-41 (nova):** cada item/foto revelado em sequência, contando a história da adequação.
- **Seção do app:** o carrossel 3D (A-15) é a estrela; a entrada da seção prepara a cena.
- **Transições entre seções:** emendas visuais (ex.: a cor de fundo mudando com a rolagem entre seções escuras e claras, ligada ao A-20) em vez de cortes secos.
- **Navegação:** mega menu com abertura coreografada (painel + colunas em defasagem curta); gaveta mobile com mola (A-5); indicador do item ativo no menu conforme a seção na tela.
- **Iluminação:** gradientes animados e brilhos só onde reforçam a ideia de "energia" da marca, com muita contenção. Nada de partículas.
- **Estados de carregamento:** imagens com placeholder elegante (cor dominante/blur leve) que dissolve na foto, sem layout shift.
- **Transições de página:** se o stack permitir de forma leve (ex.: View Transitions API nativa com fallback), transição suave entre páginas internas. Se for pesado ou arriscado, registre e não faça.

**M-5. Tecnologia.**
- Inspecione o stack (o projeto é Next.js com exportação estática) e o que já existe antes de instalar algo.
- **CSS nativo** para o simples (hover, foco, transições curtas, `@keyframes`, `animation-timeline: view()` com fallback onde fizer sentido).
- **GSAP + ScrollTrigger** só se a coreografia de rolagem exigir (ex.: linha do processo, cenas ligadas à rolagem). **Motion (motion.dev / framer-motion)** para interações em React (gaveta, carrossel, layout). Prefira **uma** biblioteca para cada função; não instale as duas sem motivo claro. Carregue sob demanda (dynamic import / só nos componentes que usam), nunca no caminho crítico do hero.
- **WebGL/Three.js só se trouxer valor visual real** e não prejudicar o celular; na dúvida, não use.
- Animar só `transform` e `opacity` (e `clip-path`/`stroke-dashoffset` quando necessário). `will-change` com parcimônia. Nada de animar `top/left/width/height`.

**M-6. Orçamento de desempenho (não negociável).**
- A home já estava com LCP acima da meta no celular. **Nenhuma animação pode piorar LCP, CLS ou INP.** Meça com Lighthouse antes e depois (mobile e desktop) e registre os números reais.
- Peso de JS de animação adicionado: registre quantos KB entraram (gzip) e justifique.
- Teste a fluidez com o throttling de CPU (4×) no DevTools/Playwright: nada pode engasgar.
- Pause animações fora da tela (IntersectionObserver) e com a aba oculta.

**M-7. Acessibilidade.**
- `prefers-reduced-motion: reduce` respeitado em **todos** os efeitos novos. **Exceções pedidas pelo Michel:** a faixa de parceiros e a cobrinha do hero seguem as regras que já valem para elas hoje.
- Nada de conteúdo que só aparece com animação: se o JS falhar, o conteúdo tem que estar visível.
- Foco do teclado sempre visível, mesmo durante animações.

**M-8. Crítica final do movimento.** Grave sequências de frames (Playwright) da home rolando no desktop e no celular e assista com olhar de diretor de motion: o ritmo está coerente? Algo chama atenção demais? Algo está "genérico de IA" (tudo entrando com o mesmo fade-up)? Corrija e registre o que mudou.

---

## 4. VALIDAÇÃO (obrigatória, no navegador)

- Rode `npm run images`, `npm run data`, `npm run og`, `npm run build`, `npm run links:check`, `npm run seo:check` e `npm run typecheck` sem erros.
- Screenshots em **360, 390, 768, 1024, 1280, 1440 e 1920 px** da home inteira, do menu mobile aberto, de `/sobre/`, das seções novas (`#vaga`, `#it-41`) e do carrossel do app. Salve em `qa/rodada-4/`.
- Teste de ponta a ponta:
  - Favicon aparece na aba; a imagem OG gerada está correta (abra o PNG).
  - Todos os destinos da tabela do A-4, a partir da home e de uma página interna.
  - Menu mobile: abre como gaveta de 85%, fecha tocando na fresta, no X e com Esc; botões menores.
  - Faixa de parceiros: de ponta a ponta, não para com mouse, clique, toque nem foco.
  - Balão do WhatsApp: sempre visível até clicar no X.
  - Cobrinha do hero: sem pausa entre ciclos e sem nenhuma outra diferença (compare frames antes/depois).
  - Hero no celular: números visíveis na primeira tela nas alturas do A-10.
  - Carrossel do app: mapa primeiro, troca a cada 3 s, manual com setas, bolinhas e arrastar, pausa fora da tela.
  - Carrossel de prédios: botões embaixo, bolinhas cinzas com a atual azul, transição fluida, foto nova do Thera.
  - "Portfólio" no menu rola até o carrossel.
  - Estadão sem nenhum resquício do rosto.
  - `prefers-reduced-motion: reduce` emulado: comportamento correto em cada efeito.
  - Navegação só por teclado na home inteira, com foco visível.
- Lighthouse (performance, acessibilidade, boas práticas, SEO) na home, mobile e desktop, **antes e depois** desta rodada. Registre os números reais.
- **Não afirme que testou algo que não testou.**

---

## 5. ENTREGÁVEIS

1. Branch `rodada-4` enviada ao GitHub, commits por item.
2. `RODADA-4-RELATORIO.md` (curto, direto): uma linha por item A-1 a A-22 e M-1 a M-8 (feito / parcial / pendente + onde), decisões criativas, referências da Parte M realmente lidas, números do Lighthouse antes/depois, KB de JS adicionados, o que não deu para validar.
3. `MOTION-SYSTEM.md` (auditoria, tokens de movimento, coreografia por seção, regras de redução de movimento, referências).
4. `REDESIGN-DECISOES.md`, `REDESIGN-IDEIAS.md` e `REDESIGN-PENDENCIAS.md` atualizados (seção própria da rodada 4).
5. Screenshots e frames em `qa/rodada-4/`.

---

## DIRETRIZ FINAL

O site já tem cara de empresa grande. Agora ele precisa ter **acabamento de estúdio**: cada clique responde, cada seção entra com intenção, cada transição é fluida, e nada pesa, pisca à toa ou atrapalha a leitura. Mude só o que foi pedido e o que eleva de verdade. Critique cada tela e cada movimento no navegador e só pare quando estiver impecável no celular e no computador.
