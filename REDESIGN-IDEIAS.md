# Redesign v2: ideias (não implementadas na versão principal)

Cada uma passou pelo filtro: melhora o entendimento ou a conversão? Combina com uma empresa grande e séria? Não é enfeite?

1. **Central de dúvidas em grupos** (esforço médio). Hoje `/guias/` lista 5 artigos. Quando houver mais artigos, agrupar por perfil (morador, síndico, empresa) com uma página por grupo, como a estrutura de SEO aprovada descreve. Aumenta a profundidade de cliques para SEO e facilita a busca.
2. **Estação mais próxima no mapa** (esforço médio). Um botão "perto de mim" que centraliza o recorte do mapa estático na cidade escolhida, sem JavaScript pesado (troca de `viewBox` por cidade). O mapa ficaria útil para o motorista, não só para o gestor.
3. **Pulso de energia no cabo, no hero** (esforço baixo, risco médio). Linha fina acompanhando o cabo na foto com um pulso viajando. Depende de uma foto em paisagem em que a posição do cabo seja estável nos recortes; ver pendência da foto do hero.
4. **Microinteração no botão primário** (esforço baixo). No hover, o brilho do LED percorre o botão uma vez. Só entra se o hero e os botões continuarem sóbrios; deixei de fora para respeitar "anime menos".
5. **Simulador de ganho do empreendimento no Hub** (esforço alto). Sem publicar tarifas, um estimador de potencial de bônus por número de vagas exigiria dados que não temos. Fica como ideia para quando houver números oficiais.
6. **Prova de operação** (esforço médio). Uma faixa com a frase "Nenhuma estação desinstalada por falta de suporte" e a linha do tempo desde 2021, só com fatos já aprovados.
7. **Página única de "Para quem é"** com os três perfis como entrada em tela cheia no celular. Hoje o "Qual é o seu caso?" já cumpre o papel na home; só vale se os testes mostrarem que a home não basta.

---

# Rodada 3: ideias que ficaram de fora

1. **LED em outras fotos** (esforço médio). A mesma técnica de contorno na página do Hub, com a foto dos orelhões. Fica de fora para o hero continuar sendo o único momento de movimento.
2. **Filtro por região no mapa** (esforço médio). Os selos "Norte, Nordeste…" viram botões que realçam a região (versões do SVG trocadas por CSS). Hoje são só informativos.
3. **Carrossel com o tipo de local** (esforço baixo). Um selo "Corporativo", "Shopping", "Hotel" no cartão, quando houver fotos de outros perfis. Os dados já têm o campo.
4. **Fotos dos shoppings Argoplan** no carrossel (esforço baixo, depende de fotos): mostraria o alcance fora de São Paulo.
5. **Etapa 1 do síndico em uma linha** (esforço baixo). Entre 1024 e 1180 px, "Laudo de demanda de energia" quebra com o ícone solto. Não mexi porque o pedido foi não tocar na parte de cima da seção.
6. **Depoimento com vídeo curto** de um síndico, quando houver depoimentos reais (esforço médio).
7. **"O que acontece depois"** na confirmação do formulário, com prazo de resposta, se a equipe quiser assumir um prazo.
8. **CSS crítico embutido.** Testado nesta rodada (`experimental.inlineCss` do Next): aumentou o HTML e piorou o LCP medido, então ficou de fora.
9. **Horário do WhatsApp de suporte no próprio botão** do popup: fora das 8h às 20h, destacar o 0800 automaticamente.

## Rodada 4
1. **Transição de página com elementos que viajam** (View Transitions): a foto de um prédio crescendo até virar o topo de uma página. Vale quando o React estabilizar `ViewTransition` (esforço médio).
2. **Calculadora da IT-41 sem preço:** a pessoa informa pavimentos e carregadores e o pedido de orçamento chega preenchido (esforço baixo).
3. **"Qual carregador?" em três toques** na seção da vaga, abrindo o WhatsApp com o modelo (esforço baixo).
4. **Legendas por tela no app:** uma linha sob o iPhone dizendo o que a tela atual faz (esforço baixo).
5. **Foto do hero em vídeo curto** do plugue encaixando, só no desktop (depende de gravação; esforço médio, atenção ao LCP).
6. **Contraste automático do botão de WhatsApp** nas seções verdes ou muito claras (esforço baixo).

## Rodada 5: ideias de movimento (B-6)

Matéria-prima: a luz azul, o cabo e o plugue, a corrente elétrica, a carga subindo, os pins no mapa, o quadro, a garagem e o símbolo (linha atravessando o círculo). Impacto = quanto muda a percepção do site. Custo = desempenho e complexidade. ★ = um dos três momentos de destaque.

| # | Ideia | Onde | Impacto | Custo | Estado |
|---|---|---|---|---|---|
| 1 ★ | A rede se acende: divisas se desenham, o mapa aparece, linhas de luz saem de São Paulo até cada cidade, pins caem por região, selos acendem e os números contam | Estações | Alto | Médio-alto | Feito |
| 2 ★ | A rolagem carrega o app: o iPhone sobe do Hub, um anel de carga enche em volta dele (barra no celular), o percentual conta e os três passos acendem | App | Alto | Médio | Feito |
| 3 ★ | O símbolo se liga: o contato sobe como um cartão sobre a seção anterior e, na borda, a linha chega, o círculo se fecha e a linha segue | Fechamento | Alto | Baixo | Feito |
| 4 | O cabo desce do quadro até a vaga, acende as etapas, o plugue encaixa e a garagem clareia | Vaga | Alto | Médio | Feito |
| 5 | A linha dos síndicos cresce suave, com uma centelha na ponta, e cada etapa "liga" com o ícone | Síndicos | Alto | Baixo | Feito (corrige o engasgo) |
| 6 | Três cartões chegam de alturas diferentes e se alinham; as fotos deslizam dentro da moldura | Qual é o seu caso? | Alto | Baixo | Feito |
| 7 | As quatro fotos saem de uma pilha e se espalham (no celular, entram em leque pela direita) | IT-41 | Alto | Médio | Feito |
| 8 | Um traço de luz contorna a foto dos orelhões e os seis diferenciais recebem energia um a um | Eletrix Hub | Alto | Médio | Feito |
| 9 | A câmera se aproxima do carro e a foto escurece; a luz continua acesa | Hero | Médio-alto | Baixo | Feito |
| 10 | A fileira de prédios chega deitada e se levanta, como fachadas sendo erguidas | Portfólio | Médio | Baixo | Feito |
| 11 | A foto se abre como cortina, a menor entra de lado e os três pilares sobem com um marcador azul | Por que a Eletrix | Médio | Baixo | Feito |
| 12 | O cartão da troca vira de frente e os itens vão sendo marcados | Troca de operador | Médio | Baixo | Feito |
| 13 | O marca-texto passa palavra por palavra pelo trecho que resume o resultado | Depoimentos | Médio | Baixo | Feito |
| 14 | Títulos que "carregam": as palavras vão do apagado ao cheio | Síndicos e troca | Médio | Baixo | Feito (só em dois) |
| 15 | A faixa de parceiros ganha velocidade enquanto a pessoa rola, sem nunca parar | Parceiros | Médio | Baixo | Feito |
| 16 | Luz que acompanha o mouse nos cartões escuros; iPhone e foto do Hub se inclinam na direção do cursor | Computador | Médio | Baixo | Feito |
| 17 | Cartões respondem ao toque | Celular | Baixo | Baixo | Feito |
| 18 | Plugue solto que tenta voltar à tomada, com busca dos caminhos | Página 404 | Baixo | Baixo | Feito |
| 19 | Barra de carga da página sob o cabeçalho | Todo o site | Baixo | Baixo | Fora: vira "barra de leitura" genérica e disputa com a carga do app |
| 20 | Uma cena fixada, "um dia de recarga" | Home | Alto | Alto | Fora: prender a rolagem no celular é o risco que o pedido manda evitar na dúvida |
| 21 | Pulsos de luz viajando sem parar pelas linhas do mapa | Estações | Médio | Médio-alto | Fora: animação contínua sobre o mapa foi o que engasgava o carrossel |
| 22 | Um cabo de luz atravessando a página inteira, ligando as seções | Home | Alto | Alto | Fora: desenhar um traço do tamanho da página a cada quadro custa caro no celular |
| 23 | Vídeo curto do plugue encaixando no hero | Hero | Médio | Alto | Fora: depende de gravação |
| 24 | Números do hero contando com a rolagem | Hero | Baixo | Baixo | Fora: com o B-1 eles estão na primeira tela e contam quando aparecem |
| 25 | Foto de um prédio crescendo até virar o topo da página dele | Portfólio | Médio | Médio | Fora: depende de transição de página nativa no framework |
