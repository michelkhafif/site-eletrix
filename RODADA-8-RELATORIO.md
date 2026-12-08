# Rodada 8: estrutura para o Google

## Precisa da sua confirmação
- **Horário do WhatsApp de suporte:** o site continua com 8h às 22h (sua correção de 01/12). O pedido desta rodada citava 8h às 20h.
- **LinkedIn:** ficou fora dos dados estruturados porque há duas URLs diferentes. Qual é a oficial?
- **Artigos:** vale uma leitura sua, principalmente os de lei, norma e condomínio.
- **Search Console:** seguir `RODADA-8-SEARCH-CONSOLE.md`.

## Menu
Mesmos nomes, ordem e visual. Cada solução agora abre a própria página, e os links estão no HTML (antes o painel do computador só existia depois do clique). "App" abre /app/. "Painel de gestão", "Estações" e "Portfólio" seguem levando à seção da home, porque não têm página. A home ganhou um link "Saiba mais" na seção do app.

## Páginas criadas
- https://eletrix.mobi/app/
- Seis grupos da Central de dúvidas:
- https://eletrix.mobi/guias/carregar-em-casa/
- https://eletrix.mobi/guias/condominio/
- https://eletrix.mobi/guias/empresas-e-shoppings/
- https://eletrix.mobi/guias/normas-e-seguranca/
- https://eletrix.mobi/guias/uso-e-custo/
- https://eletrix.mobi/guias/carro-eletrico-primeiros-passos/
- 26 artigos (lista abaixo). Nada disso entrou no menu principal.

## Títulos
| Página | Título |
|---|---|
| / | Eletrix: recarga de carro elétrico para prédios e vagas |
| /eletrix-hub/ | Eletrix Hub: recarga para prédios corporativos e shoppings | Eletrix |
| /eletrix-rent/ | Eletrix Rent: locação de carregadores | Eletrix |
| /empresas/ | Para empresas: recarga de carros elétricos | Eletrix |
| /condominios/ | Carregador para condomínios | Eletrix |
| /instalacao-carregador-residencial/ | Instalação de carregador na sua vaga | Eletrix |
| /carregadores/ | Carregadores 7,4 kW: WEG, Intelbras, Livoltek | Eletrix |
| /laudo-de-demanda/ | Laudo de demanda: carregador de carro elétrico | Eletrix |
| /infraestrutura-seca/ | Infraestrutura seca: recarga em prédios | Eletrix |
| /controle-de-demanda/ | Controle de demanda para carregadores | Eletrix |
| /adequacao-it-41/ | Adequação à IT-41: carregador veicular | Eletrix |
| /troca-de-operador/ | Troca de operador de carregadores | Eletrix |
| /white-label/ | White label: carregadores com a sua marca | Eletrix |
| /app/ | App Eletrix: encontre, recarregue e pague | Eletrix |
| /suporte/ | Suporte Eletrix 24h | Eletrix |
| /guias/ | Central de dúvidas sobre carro elétrico | Eletrix |
| /sao-paulo/ | Carregador de carro elétrico em São Paulo | Eletrix |
| /rio-de-janeiro/ | Carregador de carro elétrico no Rio de Janeiro | Eletrix |
| /curitiba/ | Carregador de carro elétrico em Curitiba | Eletrix |
| /campinas/ | Carregador de carro elétrico em Campinas | Eletrix |
| /sobre/ | Sobre a Eletrix: recarga desde 2021 | Eletrix |
| /imprensa/ | Imprensa: a Eletrix no Estadão | Eletrix |
| /contato/ | Fale com a Eletrix | Eletrix |
| /perguntas-frequentes/ | Perguntas frequentes: recarga elétrica | Eletrix |
| /politica-de-privacidade/ | Política de privacidade | Eletrix |
| /termos-de-uso/ | Termos de uso do site | Eletrix |
| /parceiros/ | Parceiros e clientes | Eletrix |

Descrições únicas, de 140 a 160 caracteres. O título do Hub tem 68 caracteres, como pedido.

## Dados estruturados
Organization e WebSite (WebSite só na home), Service nas soluções (sem preço), SoftwareApplication no app (sem nota), BreadcrumbList nas internas, Article nos artigos e FAQPage onde há perguntas visíveis. A validação automática roda no build. No validator.schema.org, com o site no ar: home, Hub, app, um artigo e contato, todos com 0 erros e 0 avisos.

## Artigos novos
1. Como carregar carro elétrico em casa?: https://eletrix.mobi/guias/como-carregar-carro-eletrico-em-casa/
2. Pode carregar carro elétrico na tomada comum?: https://eletrix.mobi/guias/carregar-carro-eletrico-na-tomada-comum/
3. Wallbox: o que é e quando vale a pena?: https://eletrix.mobi/guias/wallbox-o-que-e/
4. Carregador portátil ou wallbox: qual escolher?: https://eletrix.mobi/guias/carregador-portatil-ou-wallbox/
5. Carro híbrido plug-in precisa carregar na tomada?: https://eletrix.mobi/guias/carregar-hibrido-plug-in/
6. Como instalar carregador no condomínio?: https://eletrix.mobi/guias/como-instalar-carregador-em-condominio/
7. Precisa de assembleia para instalar carregador?: https://eletrix.mobi/guias/assembleia-carregador-carro-eletrico/
8. Meu prédio aguenta carregadores de carro elétrico?: https://eletrix.mobi/guias/predio-aguenta-carregadores/
9. Que regras o condomínio deve ter para a recarga?: https://eletrix.mobi/guias/regras-de-recarga-no-condominio/
10. Como ter carregador de carro elétrico na empresa?: https://eletrix.mobi/guias/carregador-para-empresa/
11. Vale a pena ter recarga em shopping e estacionamento?: https://eletrix.mobi/guias/recarga-em-shopping-e-estacionamento/
12. Carregador de carro elétrico em hotel: como funciona?: https://eletrix.mobi/guias/carregador-em-hotel/
13. Como trocar a empresa que opera os carregadores?: https://eletrix.mobi/guias/trocar-empresa-de-carregador/
14. O que é a NBR 17019?: https://eletrix.mobi/guias/nbr-17019-o-que-e/
15. Quais são os modos de recarga 1, 2, 3 e 4?: https://eletrix.mobi/guias/modos-de-recarga-carro-eletrico/
16. Quais placas a IT-41 exige para carregadores?: https://eletrix.mobi/guias/sinalizacao-it-41-carregador/
17. Quanto custa carregar um carro elétrico?: https://eletrix.mobi/guias/quanto-custa-carregar-carro-eletrico/
18. Quanto um carro elétrico gasta de energia por mês?: https://eletrix.mobi/guias/quanto-gasta-de-energia-por-mes/
19. O que é a taxa de ociosidade na recarga?: https://eletrix.mobi/guias/taxa-de-ociosidade-na-recarga/
20. Pode carregar carro elétrico na chuva?: https://eletrix.mobi/guias/carregar-carro-eletrico-na-chuva/
21. Quais são os tipos de conector de carro elétrico?: https://eletrix.mobi/guias/tipos-de-conector-carro-eletrico/
22. Qual a diferença entre recarga AC e DC?: https://eletrix.mobi/guias/diferenca-recarga-ac-dc/
23. Quanto tempo leva para carregar um carro elétrico?: https://eletrix.mobi/guias/quanto-tempo-leva-para-carregar/
24. Qual é a autonomia de um carro elétrico?: https://eletrix.mobi/guias/autonomia-do-carro-eletrico/
25. Carro elétrico gasta menos que gasolina?: https://eletrix.mobi/guias/carro-eletrico-ou-gasolina-custo-por-km/
26. Como usar um eletroposto?: https://eletrix.mobi/guias/como-usar-um-eletroposto/

Cada um tem pelo menos 800 palavras, resposta no começo, perguntas como subtítulos, FAQ e "Leia também". Os cinco artigos antigos não foram reescritos (quatro têm menos de 800 palavras).

**Fontes:** Lei estadual SP 18.403/2026 (site da Alesp) e Portaria CCB-003/970/2026 (Corpo de Bombeiros de SP). Preços de exemplo estão marcados como hipotéticos. A pesquisa de temas (`qa/rodada-8/pesquisa-temas.csv`) usou o autocompletar do Google; "As pessoas também perguntam" e fóruns não foram levantados, e a prioridade é julgamento, sem volume de busca medido.

## Testes
- typecheck, lint, build, `seo:check` (64 páginas), `links:check` e verificação de produção: sem erros.
- Painel 254/254, rodada 5 246/246, sem estouro de largura, carrossel de prédios ok.
- Rodada 6: um teste esperava que o menu rolasse a home; foi ajustado ao novo comportamento e o bloco passou (32/32).
- Menu no celular: em 520 toques, 1 abertura lenta (1017 ms) e 4 sem animação; as cinco páginas repetidas isoladas passaram em 40 toques.

## Lighthouse (celular, mediana de 5, local)
| Página | Desempenho antes → depois | SEO |
|---|---|---|
| Home | 90 → 91 | 100 |
| Eletrix Hub | 93 → 92 | 100 |
| Instalação na vaga | 94 → 93 | 100 |
| Condomínios | 91 → 92 | 100 |

Acessibilidade e boas práticas: 100 nas quatro.

## Comparação visual (360, 390, 768 e 1440)
As diferenças são: blocos e links novos, títulos de artigos nas listas "Dúvidas sobre…" (algumas ganharam uma linha), cabeçalho e rodapé dos artigos antigos, a Central de dúvidas reorganizada, o "Saiba mais" da home, o rótulo "Central de dúvidas" na página 404 e ruído de renderização em fotos. Imagens em `qa/rodada-8/diferencas/`.

## Conferido no ar (08/12)
Deploy concluído. As 64 URLs do sitemap respondem 200 com a canônica certa; menu, robots.txt e sitemap.xml corretos; endereço inexistente responde 404; o contato com parâmetros aponta para /contato/.

## Limite conhecido
As rotas antigas continuam com redirecionamento na própria página: o GitHub Pages não permite 301 por endereço.

No ar em https://eletrix.mobi
