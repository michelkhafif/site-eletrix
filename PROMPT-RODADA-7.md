# PROMPT — RODADA 7: LINK DA APP STORE, MENU DO CELULAR E SEÇÃO "PAINEL DE GESTÃO"

> Execução autônoma. **Leia este arquivo inteiro antes de começar.** Idioma: português do Brasil.
> O site está no ar em **https://eletrix.mobi** e **todo push na `main` publica direto no site oficial**. Por isso: trabalhe na branch `rodada-7`, valide tudo e só então faça o merge na `main` e publique (seção 4).
> Tudo dos prompts anteriores continua valendo (`CLAUDE.md`, `MOTION-SYSTEM.md`, regras de texto, acessibilidade, `prefers-reduced-motion`, desempenho, mobile e desktop pensados separadamente). Onde este prompt contradiz os anteriores, vale este.
> **Não pare e não faça perguntas.** Na dúvida, decida pelo que deixa o site melhor e registre em `REDESIGN-DECISOES.md`.

---

## D-1. Link da App Store: trocar para a loja do Brasil
- O link do "Baixe o App" no computador foi colocado com `/sa/` (loja da Arábia Saudita). Troque para a loja do Brasil em **todo o projeto**:
  **https://apps.apple.com/br/app/eletrix/id6444454547**
- No celular continua tudo igual (link da Coderbox).

---

## D-2. Menu do celular ainda travando (corrigir de verdade)
**O problema, como o Michel descreve:** no celular, ao abrir **qualquer outra página** (ex.: "Fale com a Eletrix") e tocar nos três traços do menu, **às vezes trava**: precisa tocar até 3 vezes para abrir, e quando abre, **abre sem a animação** de deslizar.
A rodada 6 corrigiu um caso (toque antes de a página terminar de carregar), mas o problema continua no aparelho real. Trate como bug sério:

1. **Reproduza de verdade.** Playwright com emulação de iPhone (WebKit) e Android (Chromium), `hasTouch: true`, toques reais (`tap`), com rede e CPU lentas (CPU 4×, rede "Fast 3G"). Cenários:
   - entrar direto em cada página interna (`/contato/`, `/sobre/`, `/parceiros/`, páginas de serviço, artigos) e tocar no menu logo no início, no meio e depois do carregamento;
   - navegar da home para outra página pelo site (inclusive pela transição de página) e tocar no menu;
   - abrir, fechar e abrir de novo várias vezes seguidas;
   - com o aviso de cookies aberto e fechado; com o balão do WhatsApp aberto; depois de rolar a página; depois de focar um campo do formulário e fechar o teclado.
   Rode cada cenário dezenas de vezes (o erro é intermitente) e registre a taxa de falha antes da correção.
2. **Ache a causa real.** Suspeitas a investigar: hidratação do React atrasada nas páginas internas (o botão aparece antes de o JavaScript ligar o clique); scripts pesados (GSAP, cenas, carrosséis, aviso de cookies) ocupando a thread principal na hora do toque; ouvintes duplicados ou trocados após a transição de página (abre e fecha no mesmo toque); estado do menu que não reseta ao trocar de página; transição CSS cancelada porque a classe é aplicada antes de o elemento estar pintado (por isso abre "sem movimento"); `touch-action`, `pointer-events` ou alguma camada invisível por cima do botão; `body` travado de uma abertura anterior.
3. **Corrija na raiz**, para o menu:
   - abrir **sempre no primeiro toque**, em **todas** as páginas, mesmo durante o carregamento (se o JavaScript ainda não estiver pronto, o botão precisa funcionar mesmo assim: por exemplo, um controle leve em JavaScript puro que não dependa da hidratação, ou um script mínimo e imediato só para o menu);
   - abrir **sempre com a animação** de gaveta (85% da largura, a mesma de hoje). Garanta que a transição sempre rode (aplique o estado inicial, force o quadro seguinte com `requestAnimationFrame` e só então aplique a classe de aberto);
   - fechar pela fresta, pelo X, pelo Esc e ao tocar num link, como hoje.
4. **Teste automático permanente:** abre e fecha o menu com um toque em **todas** as páginas, várias vezes, em iPhone e Android emulados, com CPU lenta, conferindo que abriu de primeira **e** que a animação aconteceu (ex.: a posição da gaveta muda ao longo de alguns quadros). Ele falha se qualquer abertura precisar de mais de um toque.
5. Registre no relatório a causa encontrada, a taxa de falha antes e depois, e o que precisa ser conferido no celular real.

---

## D-3. Nova seção: "Painel de gestão" (a administração vê tudo) 💡 (impressionar)

### Objetivo
Mostrar que **o empreendimento (administração, síndico, gestor) tem acesso a um painel de gestão** com recargas, consumo, faturamento, estações e mapa. **Sem complexidade**: a mensagem é simples e clara: *"Você acompanha tudo em um painel."* Mas a apresentação tem que **impressionar**, no mesmo nível (ou acima) da seção do aplicativo. Quem rolar até ela tem que ficar de boca aberta.

### Onde fica
- Na home, **logo depois da seção do aplicativo** (Hub → App → Painel), fechando a história: "o motorista usa o app; o empreendimento acompanha tudo no painel".
- Dê um `id` (ex.: `#painel`). O diferencial **"Dados em painel"** da seção do Eletrix Hub ganha um link discreto que rola até aqui (como o "Veja o app").
- Avalie incluir "Painel de gestão" no menu (dentro de Soluções, coluna Comércio/empresa, ou em Operações). Registre a decisão.

### Materiais (`_materiais/rodada-7/`)
| Arquivo | Tela |
|---|---|
| `01_painel_visao-geral_PRINCIPAL.png` | Visão geral: usuários, estações, sustentabilidade, mapa com estações, kWh consumidos, custo e receita estimados. **É a tela principal, sempre a primeira.** |
| `02_painel_graficos-28-dias.png` | Gráficos dos últimos 28 dias: duração, recargas, consumo, autonomia, tempo de permanência, marcas de veículos, horários mais populares |
| `03_painel_lista-de-estacoes.png` | Lista de estações com conta, cidade, recargas, kWh e status |

**Cuidados com as imagens (liberdade total):**
- Os prints **já têm dados fictícios** (o Michel editou). Você pode ajustar o que quiser para ficar mais bonito e coerente.
- **Tire ou padronize os nomes de clientes** que aparecem (ex.: "PrediosGarageInn", "CBOP" na coluna Conta): troque por nomes genéricos e coerentes (ex.: "Eletrix") ou remova a coluna. Tire também os **nomes de usuários** no canto superior direito ("michel khafif", "Daniel Costa"), trocando por algo genérico (ex.: "Administração") ou removendo.
- **Melhore a qualidade dos prints**: eles vieram com compressão e pouca nitidez. Recrie as telas com a maior fidelidade possível (por exemplo, reconstruindo em HTML/SVG os cartões, gráficos e tabela com as mesmas cores, fontes e disposição, ou ampliando e limpando as imagens), para ficarem **nítidas** dentro do mockup em telas grandes e retina. Recriar em HTML/SVG também permite animar gráficos, números e pins de verdade (D-3). Mantenha a cara do painel real da Eletrix.
- Números podem ser mantidos ou ajustados, desde que coerentes entre si e verossímeis. Não use os números do painel como dado oficial da empresa em outros lugares do site.
- Use o pipeline de imagens (AVIF/WebP, `srcset`) para o que continuar como imagem.

### A experiência (ideia do Michel + liberdade total para ir além)
- **Ideia base do Michel:** um **mockup de computador** (notebook ou monitor premium, moldura fina, realista) **parado** e, dentro da tela, **as telas do painel passando de baixo para cima**, como se alguém estivesse rolando o painel.
- **Leve isso a outro nível.** Pense de verdade (ultrathink) e proponha pelo menos **5 conceitos** em `REDESIGN-DECISOES.md`, escolha o mais impressionante que continue profissional e rápido, e implemente com acabamento de estúdio. Ideias para avaliar e combinar:
  - **Rolagem dentro da tela ligada à rolagem da página** (scrub com GSAP): enquanto a pessoa desce, o notebook fica fixo por um trecho curto (pin) e o painel rola por dentro da tela, passando pela visão geral, pelos gráficos e pela lista de estações; ao subir, volta.
  - **O notebook "abrindo"**: a tampa sobe em perspectiva quando a seção entra na tela e a tela "liga" com um brilho, mostrando a visão geral.
  - **Destaques saltando da tela**: números reais do painel (ex.: kWh consumidos, receita estimada, total de estações, recargas) saem da tela em cartões flutuantes 3D ao lado do notebook, com contagem animada, e voltam quando a tela muda.
  - **Mapa vivo**: no momento da visão geral, pins do mapa acendem em sequência dentro da tela.
  - **Gráficos que crescem**: no momento dos gráficos, as barras parecem subir (uma camada animada sobre a imagem ou um trecho recriado em SVG nas mesmas cores).
  - **Profundidade e luz**: leve inclinação 3D do notebook acompanhando o mouse no computador; reflexo de luz passando pela tela; sombra realista no chão.
  - **Celular + notebook juntos**: o iPhone do app (seção anterior) "passa a bola" para o notebook do painel, ligando as duas seções.
- **Texto mínimo:** um título curto e forte (ex.: "Gestão completa, em tempo real." ou melhor), uma linha de apoio e 3 a 4 itens curtíssimos (ex.: "Recargas e consumo", "Faturamento e repasses", "Status de cada estação", "Relatórios para download"). **Só cite o que aparece nas telas ou já está no site.** Um botão com cor para o `/contato/` com o interesse Eletrix Hub pré-selecionado (ex.: "Quero esse painel no meu prédio").
- **Celular pensado à parte:** mockup proporcional (notebook menor ou tablet), a mesma ideia de telas passando, sem prender a rolagem por muito tempo, legível e fluido. Nada de seção "quebrada" ou gigante no celular.
- **Regras de qualidade:** 60 fps, só `transform`/`opacity`/`clip-path`, nada de layout shift, imagens carregadas sob demanda (a seção não pode pesar a abertura do site), GSAP carregado como hoje (sob demanda), `prefers-reduced-motion` mostrando a visão geral parada com os destaques estáticos. Se usar pin, que seja curto e muito bem testado no celular.
- Grave a seção rolando para baixo e para cima (celular e computador), assista como diretor de motion e refaça até estar no nível "qualquer um que olha fica impressionado".

---

## 4. VALIDAÇÃO E PUBLICAÇÃO
1. `npm run images`, typecheck, lint, build, `seo:check`, `links:check` e a bateria de testes de `scripts/qa/` sem erros, mais os testes novos (menu em todas as páginas; seção do painel).
2. Screenshots e gravações em `qa/rodada-7/` (360, 390, 768, 1024, 1440, 1920 px): seção do painel, menu do celular abrindo em páginas internas.
3. Lighthouse da home (mediana de 5): o desempenho do celular **não pode cair** em relação ao atual por causa da seção nova.
4. Commit por item, push da `rodada-7`, merge na `main`, push, acompanhe o deploy até o fim e **confira no ar em https://eletrix.mobi** (link da App Store no computador, menu no celular, seção do painel).
5. `RODADA-7-RELATORIO.md` curto: D-1, D-2 (causa e taxa de falha antes/depois), D-3 (conceito escolhido e por quê), testes, Lighthouse e o que conferir no celular real. Termine com "No ar em https://eletrix.mobi".
