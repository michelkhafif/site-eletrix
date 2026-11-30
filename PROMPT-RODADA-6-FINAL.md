# PROMPT — RODADA 6 (FINAL): ÚLTIMOS AJUSTES, VALIDAÇÃO COMPLETA E PUBLICAÇÃO

> Execução autônoma. **Leia este arquivo inteiro antes de tocar em qualquer arquivo.**
> Idioma do site, dos commits e dos relatórios: português do Brasil.
> **Esta é a última rodada de desenvolvimento.** Depois dela o site está pronto. Faça cada item com muita atenção, valide o site inteiro e **publique** (seção 5).

---

## 0. COMO TRABALHAR

### 0.1 Vá até o fim
- **Não pare e não faça perguntas.** Na dúvida, escolha o que deixa o site melhor, registre em `REDESIGN-DECISOES.md` e siga.
- Só termine quando **C-1 a C-8** estiverem feitos, a **validação completa** (seção 4) tiver passado e o site estiver **publicado** (seção 5).
- Travou 3 vezes no mesmo ponto? Registre em `REDESIGN-PENDENCIAS.md`, siga e volte no fim.
- **Não gaste horas em micro-otimização de desempenho.** O limite é o da seção 4.3. Atingiu, siga em frente.
- Lista de tarefas com um item por correção.

### 0.2 Faça só o que foi pedido, com perfeição
- Vários itens desta rodada são **ajustes precisos** que o Michel pensou e pediu exatamente assim (C-6, C-7, C-8). **Faça apenas o que está descrito, sem mexer em mais nada** (principalmente na foto do hero).
- O item com 💡 (C-5, carrossel de prédios) tem liberdade criativa: pense a fundo (ultrathink), registre 2 alternativas em `REDESIGN-DECISOES.md`, escolha e implemente a melhor.
- Depois de cada item: **abra no navegador, tire screenshot (celular e computador), compare com o antes e corrija** até ficar impecável.

### 0.3 Contexto
- Leia antes: `CLAUDE.md`, `MOTION-SYSTEM.md`, `REDESIGN-DECISOES.md`, `REDESIGN-PENDENCIAS.md`, `GO-LIVE.md` e o relatório da rodada 5 (se existir).
- Tudo dos prompts anteriores continua valendo (texto, acessibilidade, `prefers-reduced-motion`, desempenho, mobile e desktop pensados separadamente, contatos, pré-seleção no `/contato/`, regras da faixa de parceiros e da cobrinha, cookies). **Onde este prompt contradiz os anteriores, vale este.**
- **Materiais:** `_materiais/rodada-6/` (tabela na seção 1). Imagens novas entram **só pelo pipeline** `scripts/optimize-images.mjs` (`npm run images`).

### 0.4 Git
1. `git status`, `git pull`, crie a branch `rodada-6` a partir da `main`.
2. Commits pequenos, um por item (ex.: `C-3: menu do celular abre de primeira na página de contato`).
3. A publicação está na seção 5 (desta vez **publique**, depois da validação).
4. Nunca `push --force`, nunca reescrever histórico.

---

## 1. MATERIAIS (`_materiais/rodada-6/`)

| Arquivo | O que é | Onde usar |
|---|---|---|
| `01_REF_secao-hub-foto-animacao.png` | Print da seção Eletrix Hub (computador), com a foto dos orelhões à direita | Referência do C-1 |
| `02_app_6-tela-bloqueio-carregando.png` | Print do app: tela de bloqueio do iPhone com a recarga em andamento (Carregando, 5%, Encerrar, R$ 0,17) | **Nova tela** no carrossel do app (C-2) |
| `03_qual-o-seu-caso_sindico-gestor_NOVA.png` | Parede com carregador azul, caixa Eletrix, placas S.A.V.E., quadro sinalizado (1448×1086, boa qualidade) | **Nova foto do card Síndico e gestor** (C-4) |
| `04_predio_pinheiros-corporate_NOVA.png` | Prédio de vidro escuro com avenida arborizada e parque. **Atenção: só 300×240 px** | **Nova foto do Pinheiros Corporate** no carrossel de prédios (C-5) |
| `05_predio_spazio-faria-lima_NOVA.png` | Torre de vidro azul com base de granito (1024×1536) | **Nova foto do Spazio Faria Lima** no carrossel de prédios (C-5) |
| `06_REF_carrossel-enderecos-da-rede.png` | Print do carrossel "Alguns endereços da rede" hoje | Referência do C-5 |
| `07_REF_hero-letra-g-de-vaga-cortada.png` | Título do hero com o "g" de "vaga" cortado embaixo | Referência do C-7 |
| `08_REF_hero-linha-it41-celular.png` | Hero no celular: pergunta e link da IT-41 em duas linhas | Referência do C-8 |

---

## 2. CORREÇÕES (C-1 a C-8)

### C-1. Foto da seção Eletrix Hub: animação travada ao rolar
- Ref.: `01_REF_...`. Ao passar o mouse, a foto reage (isso está bom, mantenha). Mas **ao rolar a página, a animação de entrada da foto não acontece direito ou trava** (o traço de luz em volta da foto, o parallax e/ou a revelação).
- Descubra a causa (gatilho do ScrollTrigger calculado antes de a foto carregar, conflito entre o efeito do mouse e o da rolagem no mesmo `transform`, `clip-path` animado junto com escala, falta de `refresh` depois do carregamento das imagens, etc.) e deixe **fluida**, avançando ao descer e voltando ao subir, como as outras cenas.
- Se o efeito do mouse e o da rolagem mexem no mesmo elemento, separe em camadas (um elemento para a rolagem, outro para o mouse) para não brigarem.
- Teste no computador (1280, 1440, 1920) e no celular, rolando para baixo e para cima, e com CPU 4× mais lenta.

### C-2. Nova tela no carrossel do app
- Adicione `02_app_6-tela-bloqueio-carregando.png` como **mais uma tela** no carrossel do iPhone (a tela de bloqueio com a recarga em andamento). O **mapa continua sendo a primeira**. Sugestão de posição: logo depois de "acompanhamento da recarga" (as duas falam da recarga em andamento). Registre a ordem final.
- Mesmo tratamento das outras telas (recorte, barra de status limpa como as demais, se fizer sentido; não altere o conteúdo da tela).
- Texto alternativo: "Tela de bloqueio do iPhone com a recarga Eletrix em andamento".
- Atualize as bolinhas/contagem do carrossel. Confira que a troca automática, as setas, as bolinhas e o arraste continuam perfeitos com uma tela a mais.

### C-3. Menu do celular travando na página "Fale com a Eletrix"
- Erro: no celular, na página `/contato/`, ao tocar no menu para ir para outra página, **o menu não abre de primeira**: precisa tocar umas 3 vezes.
- Reproduza no Playwright com emulação de iPhone e Android (toque real, `hasTouch: true`), entrando em `/contato/` direto e também vindo da home. Descubra a causa: algo que cobre o botão do menu nessa página (camada do formulário, do aviso de cookies, do botão do WhatsApp ou do popup de suporte com `pointer-events` ativo), foco preso no formulário, teclado virtual, estado do menu que não reseta ao trocar de página, ouvinte de toque duplicado, a transição de página, etc.
- Corrija a causa (não o sintoma). O menu tem que abrir **no primeiro toque** em **todas** as páginas. Crie um teste automático que abre o menu com um toque em cada página do site e falha se não abrir de primeira.

### C-4. "Qual é o seu caso?" no celular
- **Só no celular:** reduza **um pouco** a altura das fotos dos três cards (algo como 15–20% mais baixas). Não exagere: as fotos continuam com presença, só para a pessoa não precisar rolar tanto.
- Troque a foto do card **Síndico e gestor** por `03_qual-o-seu-caso_sindico-gestor_NOVA.png` (mais qualidade). Enquadre bem (carregador e placas visíveis), mesmo tratamento das outras duas, conferindo no celular e no computador.

### C-5. Carrossel "Alguns endereços da rede": fotos novas + carrossel em profundidade 💡
**Fotos:**
- **Pinheiros Corporate** → `04_predio_pinheiros-corporate_NOVA.png`.
  - **Atenção:** a imagem tem só **300×240 px** e vai ficar borrada num cartão grande. Use-a assim mesmo (o Michel pediu), com a melhor qualidade possível (sem ampliar além do necessário). Registre em `REDESIGN-PENDENCIAS.md` que é preciso uma versão em alta resolução dessa foto.
- **Spazio Faria Lima** → `05_predio_spazio-faria-lima_NOVA.png`.

**Novo comportamento do carrossel (o Michel quer algo realmente profissional aqui):**
- Ref.: `06_REF_...`. Hoje o carrossel anda "travado", de cartão em cartão.
- **Cartão principal em destaque:** o cartão do centro é o principal: **maior e mais à frente**. Os vizinhos ficam **menores e para trás** (escala menor, levemente mais escuros e/ou com profundidade), diminuindo conforme se afastam do centro. Ao rolar, o cartão que chega ao centro **cresce e vem para frente**, e o que sai **diminui e vai para trás**, de forma contínua (a escala e a profundidade acompanham a posição exata, não mudam aos saltos).
- **Rolagem livre e fluida:** arrastar com o dedo (celular) ou com o mouse/trackpad (computador) move o carrossel **suavemente, acompanhando o gesto**, com **inércia** (ao soltar, ele continua deslizando e desacelera naturalmente) e depois **se acomoda no cartão mais próximo do centro** (snap suave). Sem travas, sem pulos, a 60 fps.
- **Automático também:** continua avançando sozinho (a cada ~3 s, transição fluida). Pausa durante o arraste e alguns segundos depois; pausa quando sai da tela e com a aba oculta. Mantenha o botão de pausa.
- **Infinito**, sem emenda visível.
- Mantenha as setas e as bolinhas (a ativa em azul) no computador; no celular, as bolinhas e o arraste. Teclado (setas) quando focado.
- **No celular, com o mesmo cuidado:** cartão central ocupando ~75–80% da largura, vizinhos aparecendo nas bordas, menores e atrás; arraste natural com o polegar, sem conflitar com a rolagem vertical da página (gesto horizontal move o carrossel, gesto vertical rola a página).
- **Desempenho:** este carrossel já foi apontado como lento. Poucos cartões reais no DOM (reaproveitados para o loop), só `transform`/`opacity` animados, fotos com `srcset/sizes` justos e pré-decodificadas antes de chegar ao centro, `will-change` só durante o movimento. Meça a fluidez antes e depois.
- 💡 Avalie implementar do zero (código próprio com física simples) ou com uma biblioteca leve (ex.: Embla Carousel, que tem arraste com inércia e loop, e permite escalar os cartões pela distância ao centro), carregada sob demanda. Registre a escolha.
- `prefers-reduced-motion`: sem avanço automático e sem inércia; troca simples.

### C-6. Menu do celular: descrição curta no Eletrix Hub e no Eletrix Rent
- No menu do celular (gaveta), dentro de Soluções, acrescente uma **descrição curta** para dizer para quem é cada produto:
  - **Eletrix Hub** — Recarga tarifada · corporativos e shoppings
  - **Eletrix Rent** — Recarga coletiva · residenciais e hotéis
- Formato: o nome em destaque e a descrição **embaixo, em texto menor e mais claro** (não entre parênteses na mesma linha, que fica apertado). Escolha o melhor formato visual e registre. Confira que não quebra o alinhamento dos outros itens.
- Se no menu do computador (mega menu) já houver descrição equivalente, mantenha coerência de texto.

### C-7. Hero: o "g" de "vaga" está cortado embaixo
- Ref.: `07_REF_...`. No título "Rede de recarga para carros elétricos, do prédio à sua vaga.", a parte de baixo das letras com perna (o "g" de "vaga", e confira também "p", "g" de "recarga") está sendo cortada.
- Causa provável: a máscara da animação de entrada do título (`.hero-mask` com `overflow: clip` e `overflow-clip-margin` pequeno) ou `line-height` muito justo. Corrija **sem mudar o tamanho, o peso, a quebra de linha nem a posição do título** e sem perder a animação (ex.: aumentar a margem de corte embaixo, ou `padding-bottom` na máscara com `margin-bottom` negativo equivalente).
- Confira com zoom em 360, 390, 430, 768, 1024, 1440 e 1920 px: nenhuma letra cortada, durante e depois da animação.

### C-8. Hero no celular: linha da IT-41 em uma linha só e bloco descendo
**Faça apenas isto, nada além:**
- Ref.: `08_REF_...`. Hoje, no celular, embaixo dos botões "Tenho um empreendimento" e "Carregar na minha vaga", aparecem **duas linhas**: a pergunta "Precisa se adequar à norma?" e, embaixo, o link "Adequação à norma IT-41".
1. Troque o texto do link para **"Adequação à IT-41"** (mesmo destino de hoje). A pergunta continua igual: **"Precisa se adequar à norma?"**.
2. Pergunta e link ficam em **uma linha só**: "Precisa se adequar à norma? **Adequação à IT-41**".
3. Essa linha única fica na **altura onde hoje está a segunda linha** (a do link). Ou seja, ela **desce** (não sobe).
4. **Os números da Eletrix (+300, +22, +11, +6 mil) não mudam de lugar.**
5. O **título e os dois botões descem** o equivalente à linha que foi economizada, para **aparecer mais da imagem** acima deles (o carregador/plugue).
6. **Não mexa na imagem** (mesmo recorte, posição e tamanho).
- Confira em 360, 375, 390, 412 e 430 px de largura: a linha cabe inteira sem quebrar (se em 360 px não couber, reduza um pouco o espaçamento ou a fonte só dessa linha, sem quebrar em duas, e registre). Compare o antes e o depois: só o título, os botões e a linha da IT-41 podem ter se movido.
- No computador, o texto do link também passa a ser "Adequação à IT-41"; mantenha a disposição atual do computador se já estiver em uma linha.

---

## 3. REVISÃO FINAL DO SITE INTEIRO (antes de validar)
Como é a última rodada, faça uma passada de olho de diretor de arte em **todas as páginas** (home, Fale com a Eletrix, Sobre, Parceiros, Imprensa, páginas de serviço, Central de dúvidas e artigos, cidades, Privacidade, Termos, 404), no celular e no computador:
- Nada cortado, desalinhado, sobreposto (WhatsApp, aviso de cookies, botões), sem textos com erro de digitação ou de concordância.
- Todos os botões levam ao lugar certo (com pré-seleção no `/contato/`).
- Todas as animações fluidas, sem disparar antes da hora e sem travar.
- Corrija o que encontrar (pequenos ajustes) e liste no relatório.

---

## 4. VALIDAÇÃO COMPLETA (obrigatória)

### 4.1 Automática
- `npm run images`, `npm run build`, `npm run typecheck`, lint, `npm run seo:check` e `npm run links:check` **com o prefixo do endereço de teste** (`NEXT_PUBLIC_BASE_PATH=/site-eletrix`), todos sem erros.
- Toda a bateria de testes de ponta a ponta existente (`scripts/qa/`) + os testes novos desta rodada (menu de primeira em todas as páginas, carrossel de prédios, nova tela do app, hero no celular).

### 4.2 Visual
- Screenshots em **360, 390, 430, 768, 1024, 1280, 1440 e 1920 px** da home inteira e das páginas principais. Gravação da home rolando para baixo e para cima (celular e computador) e do carrossel de prédios sendo arrastado no celular. Salve em `qa/rodada-6/`.
- Conferências específicas: "g" de "vaga" inteiro; linha da IT-41 em uma linha com os números no mesmo lugar e a foto igual; foto do Hub animando ao rolar; menu do celular abrindo de primeira no `/contato/`; carrossel de prédios com cartão central à frente, arraste com inércia e automático; tela nova no app; menu do celular com as descrições do Hub e do Rent; "Qual é o seu caso?" com fotos mais baixas no celular e foto nova do síndico.
- `prefers-reduced-motion: reduce` e navegação só por teclado na home.
- Aviso de cookies: aparece, recusar/aceitar/personalizar funcionam, nada de análise ou marketing carrega antes do consentimento.

### 4.3 Desempenho (limite, sem perseguir décimos)
- Lighthouse da home, celular e computador (mediana de 5). **Celular com desempenho 88 ou mais** e sem regressão grande no LCP em relação à rodada 5. Atingiu, siga para a publicação.

### 4.4 Relatório
- `RODADA-6-RELATORIO.md` curto: uma linha por item C-1 a C-8 (feito / parcial + onde), o que foi corrigido na revisão final, números dos testes e do Lighthouse, o que não deu para testar (iPhone e Android reais, Safari real).

**Não afirme que testou algo que não testou.**

---

## 5. PUBLICAÇÃO

### 5.1 Publicar no endereço de teste (primeiro)
Com tudo validado:
1. Commit do que faltar, `git push -u origin rodada-6`.
2. Merge da `rodada-6` na `main` (fast-forward se possível), `git push origin main`.
3. Acompanhe o deploy do GitHub Pages (`gh run watch`) até terminar com sucesso.
4. Abra **https://michelkhafif.github.io/site-eletrix/** e confira a home, o `/contato/`, uma página de serviço e um artigo no ar (celular e computador). Confira se a versão publicada é a nova (ex.: texto "Adequação à IT-41" no hero).
5. Registre no relatório: "No ar em https://michelkhafif.github.io/site-eletrix/". Depois siga para a 5.2.

### 5.2 Lançamento no domínio oficial eletrix.mobi (nesta rodada, sem parar)
O Michel quer que o site novo **substitua o eletrix.mobi nesta rodada**, sem precisar dele acordado. O site continua hospedado no **GitHub Pages**; o domínio é gerenciado na Hostinger.

**O DNS JÁ FOI TROCADO** (29/11/2026, por volta de 23h30, conferido no painel da Hostinger). Estado atual:
- `A @` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` (TTL 3600)
- `AAAA @` → `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153` (TTL 3600)
- `CNAME www` → `michelkhafif.github.io` (TTL 3600)
- Os registros do Lovable (`A @` e `A www` → `185.158.133.1`) foram apagados.
- **Intactos e que não podem ser afetados:** e-mail @eletrix.mobi na Hostinger (MX `mx1/mx2.hostinger.com`, SPF, DKIM `hostingermail-a/b/c._domainkey`, DMARC, `autodiscover`, `autoconfig`), `dash.eletrix.mobi` (Railway), envio pelo Resend em `mail.eletrix.mobi` (`resend._domainkey.mail`, `send.mail`, `rsend.mail`), `ftp`. Os TXT `_lovable` também ficaram (não atrapalham).
- **Você não tem acesso à Hostinger e não precisa mexer no DNS.** Se algo no DNS parecer errado, registre no relatório (não tente contornar).
- Até você terminar, o eletrix.mobi fica fora do ar (o Michel sabe e concordou).

**Passos (todos nesta execução, sem esperar o Michel):**
1. **Prepare o site para a raiz do domínio:** build sem o `basePath` `/site-eletrix`, `NEXT_PUBLIC_SITE_ENV=production`, canônicas, `sitemap.xml`, `robots.txt` liberando o Google, Open Graph e schema apontando para `https://eletrix.mobi`, arquivo `CNAME` com `eletrix.mobi` na pasta publicada, redirecionamentos das URLs do site antigo (Lovable) que tiverem equivalente novo. Ajuste o workflow de deploy (variáveis do build) para publicar na raiz. Faça numa branch `go-live` a partir da `main` já publicada na 5.1.
2. **Formulário funcionando em produção** (pendência desde a rodada 3): os contatos devem chegar em **admin@eletrix5.com.br**. Use o serviço de envio que o projeto já prevê; se for o Resend, o domínio `mail.eletrix.mobi` já está verificado no DNS. Se o envio depender de uma chave/segredo que não está disponível, **não invente**: deixe o formulário com uma alternativa que funcione (ex.: abrir o WhatsApp comercial com os dados preenchidos ou `mailto:`), registre em `REDESIGN-PENDENCIAS.md` exatamente o que o Michel precisa fornecer e siga com o lançamento.
3. **Analytics e Pixel:** o Michel ainda não tem o ID do Google Analytics para este site e não tem Pixel da Meta. Suba sem os dois, com o aviso de cookies funcionando, e documente no `GO-LIVE.md` onde colocar os IDs depois (variáveis `NEXT_PUBLIC_GA4_ID` e `NEXT_PUBLIC_META_PIXEL_ID` ou equivalentes).
4. Valide a build de produção localmente (servindo na raiz) com a bateria de testes, links e SEO.
5. **Confira a propagação do DNS** (`nslookup eletrix.mobi 8.8.8.8`, `nslookup www.eletrix.mobi 8.8.8.8`, e também `1.1.1.1`): devem aparecer os IPs do GitHub e o CNAME. Se ainda aparecer o IP antigo (`185.158.133.1`), espere e tente de novo a cada 5–10 minutos (até ~2 horas) antes de seguir.
6. **Virada:** merge da `go-live` na `main`, push, e configure o domínio personalizado no GitHub Pages (`gh api -X PUT repos/michelkhafif/site-eletrix/pages -f cname=eletrix.mobi` ou equivalente). Acompanhe o deploy até terminar.
7. **HTTPS:** quando o GitHub emitir o certificado (pode levar de minutos a ~1 hora), ative **Enforce HTTPS** (`gh api -X PUT repos/michelkhafif/site-eletrix/pages -F https_enforced=true`). Tente de novo periodicamente até conseguir.
8. **Confira no ar:** `https://eletrix.mobi` e `https://www.eletrix.mobi` (o www deve redirecionar para o principal), `http://` redirecionando para `https://`, home, `/contato/` (com envio real do formulário, se o envio estiver ativo), uma página de serviço, um artigo, a 404, `robots.txt` e `sitemap.xml`, tudo sem erro de console e com as imagens carregando. Confira que `michelkhafif.github.io/site-eletrix/` redireciona para o domínio novo.
9. Atualize o `GO-LIVE.md` com o que foi feito e uma lista curta do que falta para o Michel: enviar o `sitemap.xml` no Google Search Console, colocar o ID do Analytics quando tiver, desligar o domínio dentro do projeto no Lovable, e (se ficou pendente) a chave do envio do formulário.
10. Termine o `RODADA-6-RELATORIO.md` com: "No ar em https://eletrix.mobi" (ou, se algo impediu, o motivo exato e o que falta).

---

## DIRETRIZ FINAL
É a entrega final. Capriche nos detalhes, faça só o que foi pedido nos ajustes de precisão, deixe o carrossel de prédios com cara de produto premium, valide tudo de verdade e publique. Quem abrir o site amanhã tem que ver um site pronto, fluido e sem nenhum detalhe largado.
