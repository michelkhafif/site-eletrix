# Site Eletrix

**Site de teste:** https://michelkhafif.github.io/site-eletrix/ (noindex)

Site institucional da Eletrix (Next.js 15, exportação estática, TypeScript, Tailwind).

- **Lançamento em eletrix.mobi:** [`GO-LIVE.md`](GO-LIVE.md)
- Última rodada: [`RODADA-4-RELATORIO.md`](RODADA-4-RELATORIO.md) (anterior: [`RODADA-3-RELATORIO.md`](RODADA-3-RELATORIO.md))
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
node scripts/qa/rodada4.mjs http://localhost:3001      # testes de ponta a ponta
node scripts/qa/telas4.mjs http://localhost:3001       # capturas e sequências de quadros em qa/rodada-4/
node scripts/qa/fluidez.mjs http://localhost:3001      # fluidez com processador 4x mais lento (máquina livre)
node scripts/qa/golive.mjs                             # depois de um build de produção
```

## Publicar
Todo push na `main` roda `.github/workflows/deploy.yml` e publica no GitHub Pages. Sem a variável de repositório `SITE_ENV`, sai como teste (`basePath /site-eletrix`, noindex). Com `SITE_ENV=production`, sai para `https://eletrix.mobi`. Passo a passo em `GO-LIVE.md`.
