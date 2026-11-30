# Site Eletrix

**No ar:** https://eletrix.mobi (GitHub Pages)

Site institucional da Eletrix (Next.js 15, exportação estática, TypeScript, Tailwind).

- **Lançamento e o que falta:** [`GO-LIVE.md`](GO-LIVE.md)
- Última rodada: [`RODADA-6-RELATORIO.md`](RODADA-6-RELATORIO.md) (anteriores: [`RODADA-5-RELATORIO.md`](RODADA-5-RELATORIO.md), [`RODADA-4-RELATORIO.md`](RODADA-4-RELATORIO.md), [`RODADA-3-RELATORIO.md`](RODADA-3-RELATORIO.md))
- Movimento e interações: [`MOTION-SYSTEM.md`](MOTION-SYSTEM.md)
- Decisões, pendências e ideias: `REDESIGN-DECISOES.md`, `REDESIGN-PENDENCIAS.md`, `REDESIGN-IDEIAS.md`
- Histórico da primeira versão: pasta `docs/`

## Rodar

```bash
npm install
npm run dev                      # desenvolvimento
npm run build                    # build estático em out/ (ambiente de teste)
node scripts/qa/serve.mjs 3001   # serve out/ em http://localhost:3001
```

## Dados e imagens (precisam da pasta `_materiais/`, fora do Git)

```bash
npm run images   # fotos, logos, favicon e ícones
npm run data     # pontos do mapa: geocodificação (com cache), estacoes.json e SVG
npm run og       # imagens de compartilhamento (usa o Edge para a imagem padrão)
```

## Conferir

```bash
npm run typecheck && npm run lint && npm run seo:check && npm run links:check
node scripts/qa/rodada6.mjs http://localhost:3001      # testes de ponta a ponta da rodada 6
node scripts/qa/rodada5.mjs http://localhost:3001      # testes de ponta a ponta das rodadas anteriores
node scripts/qa/capturas6.mjs http://localhost:3001    # capturas de todas as páginas em qa/rodada-6/
node scripts/qa/no-ar.mjs https://eletrix.mobi         # conferência do site publicado
node scripts/qa/topo-webkit.mjs http://localhost:3001  # topo do iPhone no WebKit (npx playwright install webkit)
node scripts/qa/telas5.mjs http://localhost:3001       # capturas, vídeos e quadros das cenas em qa/rodada-5/
node scripts/qa/carrossel5.mjs http://localhost:3001   # fluidez do carrossel de prédios (máquina livre)
node scripts/qa/fluidez5.mjs http://localhost:3001 3 4 # rolagem da home inteira, CPU 4x (use 1 para a velocidade normal)
# consentimento com GA4/Meta: build com NEXT_PUBLIC_SITE_ENV=production e IDs falsos, depois scripts/qa/consentimento.mjs
node scripts/qa/golive.mjs                             # depois de um build de produção
```

## Publicar
Todo push na `main` roda `.github/workflows/deploy.yml` e publica **o site oficial** em `https://eletrix.mobi` (use `[skip ci]` na mensagem do commit para não publicar). Teste antes localmente. Passo a passo e como voltar atrás em `GO-LIVE.md`.
