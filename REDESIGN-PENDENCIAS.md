# Redesign v2: pendências (dependem do Michel)

1. **Foto do hero.** Só existe uma foto real com carro plugado (`eletrix_carregador_totem_orelhao.jpg`, 960 × 1280 em retrato). No desktop ela é recortada em paisagem e ampliada. Se houver uma foto em paisagem, 2400 px ou mais, de carro carregando numa estação Eletrix, o hero melhora bastante.
2. **Pontos do mapa.** O CSV traz 104 pontos públicos (94 operando + 10 a instalar), em **6 estados e 21 cidades** (SP, PR, RJ, SC, RS, BA). Os números oficiais do site são "+20 cidades, +10 estados". Faltam as coordenadas dos demais estados (e a confirmação de quais podem aparecer). Para incluir: preencher o CSV (coluna "Mostrar no mapa do site" = Sim ou Depois) e rodar `npm run data`. Para mostrar um novo estado com divisas municipais, incluir o código dele em `MUNI_UFS` em `scripts/build-map.mjs`.
3. **Pontos "a instalar".** Os 10 que estão marcados "Depois" no CSV já aparecem no mapa. Se houver mais pontos a instalar, enviar a lista (nome, cidade, UF e endereço ou coordenada).
4. **Vagas privativas e pins provisórios** (linhas "Não" do CSV) continuam fora do mapa, por privacidade. Se algum deles deve aparecer, avisar.
5. **Depoimentos.** Continuam provisórios (`placeholder: true` em `src/data/content.ts`, flag `showPlaceholderTestimonials` em `src/config/site.ts`). Trocar por reais antes do lançamento.
6. **Links da imprensa.** Continuam sem URL original (o card da home leva à página de imprensa).
7. **Retrato desfocado na matéria do Estadão.** O recorte da matéria tinha o rosto do Michel no cabeçalho; foi desfocado na imagem do site. Se quiserem a página inteira original de volta (com o rosto), é só retirar o arquivo `_sem-rosto` em `scripts/optimize-images.mjs`.
8. **Estrutura de Guias em grupos.** A Parte 1 do prompt descreve "Home → /guias (5 grupos) → grupo → artigo". Hoje `/guias/` lista direto os 5 artigos. Confirmar se querem a camada de grupos (exige novas URLs).
9. **LinkedIn.** URL oficial ainda em branco em `src/config/site.ts` (o ícone só aparece quando preenchido).
10. **Redirecionamentos 301.** No domínio definitivo, as rotas antigas (`/empreendimentos/`, `/estacoes/`, `/estacao-de-recarga-veiculos-eletricos/`, `/carregador-veicular-predios-corporativos/`, `/eletroposto-tarifado/`) devem virar 301. No GitHub Pages só é possível o meta refresh.
11. **Ativar o FormSubmit** (primeiro envio do formulário gera um e-mail de confirmação para adm@eletrix5.com.br).
12. **Cidades.** A página de Campinas ainda descreve o caso de galpão logístico (Bresco Viracopos). Confirmar se mantém.
13. **Domínio do teste.** `site.ts` aponta o ambiente de teste para `michelkhafif.github.io/site-eletrix`. O README já foi atualizado na rodada anterior; conferir se o repositório publicado é esse.

---

# Rodada 3: pendências (27/11/2026)

## Bloqueiam o lançamento
1. **Depoimentos provisórios** (`placeholder: true` em `src/data/content.ts`). Trocar por reais ou desligar `showPlaceholderTestimonials`. As fotos ao lado são da operação e não identificam o local de nenhum depoimento: se os reais vierem com o nome do prédio, usar a foto dele.
2. **Link do card "O orelhão que virou ponto de recarga".** Foi usado o endereço enviado (instrução de reserva do prompt), mas ele fala de **Fórmula E / recuperação de energia nas frenagens** e quase certamente não é a matéria do orelhão. O WebFetch não abre o domínio `mobilidade.estadao.com.br` e a busca na web não encontrou a matéria. Enviar o link certo. O link do card "prédios" também não pôde ser aberto para conferência (o endereço corresponde ao título).
3. **FormSubmit** ainda precisa ser ativado (primeiro envio real para adm@eletrix5.com.br). Ver `GO-LIVE.md`.

## Números e mapa
4. **Estados: o site diz +11, os dados têm 10** (SP, PR, RJ, SC, RS, BA, MS, MG, PA, GO). Falta o 11º (PE ou outro). Números do site mantidos como pedido.
5. **Cidades: os dados têm 36**, acima do "+22" do site. Não é erro (+22 continua verdadeiro), mas vale decidir se o número deve subir. Por estado: SP 14, PR 6, MG 4, SC 3, RS 2, MS 2, GO 2, RJ 1, BA 1, PA 1.
6. **Pontos com posição aproximada** (o OpenStreetMap não tem o número; usada a rua): Citadel (SP), CASA / Cen. Adm. Sto. Amaro (SP), Shopping Serra Dourada (Altamira), Pátio Central Shopping (Patos de Minas). Se puder, enviar latitude e longitude.
7. **Pontos novos unidos a um do CSV antigo** (regra de ~150 m ou mesmo local), que por isso não têm pin próprio. Confirmar se algum é um prédio diferente: JK Square → JK 360 (132 m); JF 100 → Link School Of Business (139 m); JF 913 → Ed. JHA (120 m); Washington Commercial Building → Ed. Denver (32 m). Os demais unidos são o mesmo lugar: Clube de Campo, Biosquare, TOTVS, JK Tower, Eco Sapucaí, Plaza I, Gabriel, Denver, Padrão Park Bom Retiro e Golden Light. Resultado: 135 locais no mapa (31 novos).
8. **JK Square:** a coordenada do quarteirão pedido foi calculada (`scripts/geocode.mjs`), mas não aparece no mapa por causa da união acima.
9. **Sueste Plaza** estava como "Não mostrar" no CSV antigo e veio na lista nova: entrou no mapa.
10. Os pontos "Depois" do CSV antigo seguem no mapa com opacidade um pouco menor, mesmo os que vieram na lista nova (Biosquare, ECO Sapucaí, Gabriel, Clube de Campo). Marcar "Sim" no CSV se já operam.

## Fotos
11. **Prédio sem nome:** a foto `99_A-CONFIRMAR_predio-fachada-vermelha_SP.jpg` não foi usada. Enviar o nome para entrar no carrossel.
12. **Fotos do carrossel em baixa resolução** (ficam macias em telas de alta densidade): BFL1355 (415 px de largura, a mais crítica), CBOP (680 px), B500 (683 px). Ideal: 1200 px ou mais.
13. **Foto do hero** continua em 960 x 1280. Uma versão maior da mesma cena melhora o desktop; se for outra foto, os contornos do LED (`src/data/hero-led.json`) precisam ser refeitos.
14. **Pinheiros Corporate:** o recorte do cartão mostra a fachada e corta as pontas do letreiro da foto original.

## Parceiros
15. Logos pequenos na origem, que ficariam melhores em vetor: Atrio, Link, Pátria, WEG, GarageInn, Elias Victor Nigri, Jaime e BBZ.
16. **Safra:** usado o logotipo sem o brasão, como na referência nova. **Vitacon e Intercity:** usados os arquivos novos (os oficiais antigos eram outra versão ou só funcionavam em fundo escuro).

## Textos a confirmar
17. **Aplicativo individualizado** e **Dashboard de gerenciamento** (Hub): confirmar se valem para todo contrato. O dashboard está como "mediante solicitação". Os dois voltaram também à página `/eletrix-hub/`.
18. **Faixa de logos da home com "reduzir movimento":** na rodada anterior você pediu que ela rolasse sempre; este prompt pede que nada se mexa sozinho nesse modo. Segui o prompt atual: com a opção ligada no aparelho, a faixa fica parada e pode ser arrastada. Para voltar ao comportamento anterior, apague a regra `.marquee-track { animation: none; }` (e as vizinhas) em `src/app/globals.css`.
19. **LinkedIn:** URL oficial ainda em branco em `src/config/site.ts`.
20. `CLAUDE.md` (briefing) ainda traz os números antigos e o suporte só por WhatsApp. Atualizar para que uma próxima rodada não volte atrás.

## Itens das rodadas anteriores
Resolvidos nesta rodada: estados faltantes no mapa (parcial, ver item 4) e links da imprensa (ver item 2). Continuam: redirecionamentos 301 no domínio definitivo (ver `GO-LIVE.md`) e a camada de grupos em `/guias/`.

---

# Rodada 4: pendências (28/11/2026)

As pendências da rodada 3 sobre depoimentos, link do "orelhão", FormSubmit, 11º estado e fotos continuam, salvo o que está abaixo.

## Decidir antes de publicar
1. **Print "Lista de estações" do app:** aparece um ponto identificado como **"(Privado)"**, com o nome do edifício. O prompt manda não alterar os prints, então foi publicado como veio. A regra do projeto é não expor vagas privativas: se preferir, envie outro print ou peça para encobrir a linha.
2. **Print "Carteira":** mostra datas, valores de recarga e depósitos por **Pix**. Confirme se a conta é de teste e se Pix é forma de pagamento oferecida (o texto do site fala em cartão de crédito ou saldo em carteira).
3. **Faixa de parceiros sem nenhuma pausa** (pedido A-6). Para quem não ativa "reduzir movimento", um movimento contínuo sem botão de pausa não atende o critério **WCAG 2.2.2 (Pausar, parar, ocultar)**, nível AA. Se a conformidade pesar, a solução discreta é um botão de pausa pequeno ao lado do título.
4. **Balão do WhatsApp sempre visível** (A-8): como todo botão flutuante, passa por cima de conteúdo durante a rolagem (no celular, inclusive sobre campos do formulário até a pessoa rolar um pouco). Nada fica permanentemente coberto.
5. **Botão de emergência individual** (home) x página `/adequacao-it-41/` (botoeira por pavimento e módulo por carregador). Confirmar se o botão individual faz parte da entrega padrão; se não, ajustar a legenda.
6. **Menu sem links para as páginas de produto** (pedido A-4): elas seguem no rodapé, nas seções e no mapa do site. Se a busca por alguma cair, vale recolocar um link.

## Fotos
7. **Garagem da página Sobre** tem 1280 px de largura: fica macia em telas grandes de alta densidade. Enviar o original maior.
8. **Fotos novas** do app e da IT-41 usadas como vieram, apenas recortadas.

## Textos
9. `CLAUDE.md` continua com números antigos, preço da IT-41 e foto do CEO como material de destaque. Atualizar para uma próxima rodada não voltar atrás.

---

# Rodada 5: pendências (29/11/2026)

As pendências das rodadas anteriores continuam (depoimentos provisórios, link do "orelhão", 11º estado, FormSubmit, fotos, prints do app com "(Privado)" e Pix).

## Antes de publicar ou lançar
1. **Conferir em um iPhone de verdade:** a cor da área do relógio (B-2), a altura de "clientes" (B-1), a fluidez das cenas, o menu e o aviso de cookies. A emulação não reproduz as barras do Safari.
2. **Encarregado pelo tratamento de dados (DPO):** indicar nome e canal; o texto está marcado em `/politica-de-privacidade/`.
3. **Revisão jurídica** da política de privacidade e de cookies, incluindo a retirada da caixa de consentimento do formulário e os prazos dos cookies do Google e do Meta.
4. **IDs do Google Analytics e do Meta Pixel:** em branco em `src/config/site.ts`. Sem eles nada é medido (ver `GO-LIVE.md`).
5. **Validar os dados estruturados** no teste de resultados avançados do Google, com o site no ar.

## Para decidir
6. **Aviso de cookies sobre o hero no celular:** na primeira visita ele cobre os números até a pessoa responder.
7. **Fluidez em aparelhos fracos:** com o processador 4× mais lento, a thread principal perde mais quadros que na versão anterior (a rolagem em si não). Em velocidade normal não houve diferença para pior. Se travar em um aparelho real, a primeira cena a simplificar é a do mapa.
8. **Faixa de parceiros** agora acelera com a rolagem; segue sem botão de pausa (ver rodada 4, item 3).

---

# Rodada 6 e lançamento (30/11/2026)

## Precisa de você
1. **Ativar o formulário (2 minutos).** O envio usa o FormSubmit para **adm@eletrix5.com.br**. Abra essa caixa (olhe o spam), procure o e-mail do FormSubmit e clique no link de ativação. Não há chave nem senha a fornecer. Até a ativação, quem enviar recebe uma mensagem de erro com dois botões que levam **os dados já preenchidos** ao WhatsApp comercial ou ao e-mail.
2. **Depoimentos.** Os três textos são provisórios e **não aparecem no eletrix.mobi** (publicá-los como reais enganaria quem visita). Quando houver depoimentos reais: troque em `src/data/content.ts` e mude `showPlaceholderTestimonials` para `true` em `src/config/site.ts`.
3. **Foto do Pinheiros Corporate em alta resolução.** A recebida tem só 300 × 240 px e fica macia no cartão central. Enviar com 1200 px ou mais.
4. **C-9.** O arquivo `PROMPT-RODADA-6-FINAL.md` termina no C-8 e o texto do C-9 ("do Google") não chegou. Foi feito o que está em `REDESIGN-DECISOES.md` (C-9). Se era outra coisa, envie o texto.
5. **Tela de bloqueio do app:** o print mostra **"12 kW"** (a rede anunciada é de 7,4 kW em corrente alternada), a data "Sex. 30 de out." e um valor de teste. Publicado como veio; se preferir, envie outro print.
6. **LinkedIn:** o site anterior citava dois endereços diferentes, `linkedin.com/company/eletrix-mobility-solutions` (na página) e `linkedin.com/company/eletrixhub` (nos dados para o Google). Diga qual é o oficial para preencher em `src/config/site.ts`.
7. **Matéria do "orelhão":** o link publicado é o mesmo do site anterior, mas o endereço fala de Fórmula E e não pôde ser aberto para conferência. Confirmar.
8. **Encarregado pelo tratamento de dados (LGPD):** a política indica o e-mail de contato; informar o nome para publicar.
9. **Conferir em iPhone e Android de verdade:** o menu na página de contato (inclusive depois de digitar no formulário), o carrossel de prédios com o dedo, a foto do Eletrix Hub ao rolar e a primeira tela.

Continuam abertas as pendências anteriores sobre o 11º estado, os prints do app com "(Privado)" e Pix, as fotos em baixa resolução, a revisão jurídica e o botão de pausa da faixa de parceiros.
10. **Desempenho no celular:** mediana de 85 a 86 no Lighthouse deste computador (meta: 88; computador: 100). Medir em https://pagespeed.web.dev; se confirmar abaixo de 88, o próximo passo é reduzir o trabalho de montagem da home no carregamento.


---

# Correção B500 e Citadel (07/12/2026)

- **Resolvido:** o "prédio sem nome" da rodada 3 (item 11, `99_A-CONFIRMAR_predio-fachada-vermelha_SP.jpg`) é o **B500**: é a mesma foto da nova `03_B500_SP_fachada-faixa-vermelha.png`, em tamanho menor. O arquivo foi mantido.
- **Resolvido:** a baixa resolução da foto do B500 (rodada 3, item 12).

## A confirmar
1. **Posição do Citadel no mapa:** o ponto existe (Rua Bela Cintra, 986), mas na posição aproximada da rua. Enviar latitude e longitude.
2. **Nome do B500 no mapa:** não há ponto chamado "B500" nem "Berrini 500". Há um **"Ed. Berrini"** (Praça Professor José Lannes, Vila Olímpia). Se for o B500, confirmar para trocar o nome.
3. **`01_Fotos_Predios/17_Berrini-500_SP.jpg`** mostra outro prédio (vidro espelhado, ao lado de um com placa da Gree). O site não usa essa foto. Não usar como B500; informar que prédio é.
4. **Recortes `03b_B500_...`:** origem a confirmar (podem ser do Citadel). Não são usados.
5. **Foto do Citadel** tem 683 px de largura: fica macia em telas de alta densidade. Ideal: 1200 px ou mais.
