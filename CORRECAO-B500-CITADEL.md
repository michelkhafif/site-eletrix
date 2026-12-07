# Correção: B500 e Citadel no carrossel (07/12/2026)

## O que mudou
- O card **B500** mostrava o Citadel. Agora mostra a torre com a faixa vermelha, com texto alternativo novo.
- O **Citadel** ganhou card próprio, com a foto que estava no B500.
- O carrossel passou de 15 para **16 prédios**.
- Imagens geradas de novo; as versões antigas sem uso do B500 saíram de `public/images`.
- `_materiais/rodada-3/LEIA-ME.md` atualizado (só no computador, a pasta não vai para o Git).

## Decisões
- Ordem: B500 segue em 3º; Citadel em 12º, entre o BFL1355 e o Thera Corporate.
- Enquadramento: B500 em 50% 50%. Como a foto é horizontal e o card é quadrado, variar o eixo vertical (40% a 55%) não muda o recorte. Citadel mantém 50% 25%.
- O B500 não aparecia em outro lugar do site além do carrossel.
- Mapa: nenhum ponto foi alterado.
- `01_Fotos_Predios/17_Berrini-500_SP.jpg` mostra outro prédio e o código não a usa.

## Validação
- Imagens, typecheck, lint, build de produção, `seo:check`, `links:check` e `golive`: sem erros.
- `scripts/qa/`: `rodada5` (246 ok), `rodada6` (238 ok), `painel7` (254 ok), `menu7 todas` (256 toques, 0 falhas), `overflow` sem apontamentos. A `rodada6` foi ajustada para 16 prédios.
- Novo `scripts/qa/b500-citadel.mjs`: confere nome, foto e texto alternativo dos dois cards em 390 e 1440 px, no local e no ar. No ar também passou o `no-ar.mjs` (21 ok).
- Capturas em `qa/correcao-b500-citadel/` (as com `-no-ar` são do site publicado).

## Pendências
1. **Citadel no mapa:** o ponto está na posição aproximada da rua (Rua Bela Cintra, 986). Enviar latitude e longitude.
2. **B500 no mapa:** não há ponto com esse nome. Há um "Ed. Berrini" (Praça Professor José Lannes). Confirmar se é o B500 para renomear.
3. **Foto `17_Berrini-500_SP.jpg`:** informar que prédio é.
4. **Recortes `03b_B500_...`:** origem a confirmar; não usar.
5. **Foto do Citadel:** 683 px de largura; ideal 1200 px ou mais.

O `99_A-CONFIRMAR_predio-fachada-vermelha_SP.jpg` é o B500: pendência resolvida.

No ar em https://eletrix.mobi
