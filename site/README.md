# Site corretormarcojunior.com.br (esqueleto)

Astro estático + Worker da Cloudflare só para o formulário (`/api/lead`). Spec em `../docs/site/spec/`.

## Rodar
```bash
cd site && npm install
npm run dev      # gera o conteúdo a partir de ../dados/*.json e abre o Astro
npm run build    # gera dist/
npm test         # valida o formulário (Worker)
```

## Como o conteúdo nasce
`scripts/gerar-conteudo.mjs` lê `dados/barra-recreio-rascunho.json`, `dados/centro-rascunho.json` e `dados/empreendimentos.json` e grava `src/content/empreendimentos/<slug>.md`.
Os dados são regravados a cada execução; **o texto "Minha opinião" (corpo do .md) é preservado**. Todo empreendimento nasce com `"rascunho": true`; troque para `false` só depois de conferir os números.

## Trava de publicação
Enquanto `PUBLIC_PUBLICAR` não for `true`, o site inteiro sai com `noindex`, `robots.txt` bloqueando tudo e faixa vermelha de rascunho. Mesmo publicado, páginas com `rascunho: true` continuam `noindex`.

## Antes de ir ao ar (pendências)
1. `PUBLIC_WHATSAPP`, `PUBLIC_CRECI`, `PUBLIC_TURNSTILE_SITEKEY` (ver `.env.example`).
2. Worker: `CRM_URL` em `wrangler.jsonc`; segredos `CRM_TOKEN` e `TURNSTILE_SECRET` com `wrangler secret put`.
3. Limite por IP no `/api/lead` (previsto na spec; **ainda não implementado**): usar regra de rate limiting da Cloudflare.
4. Conferir os números de cada empreendimento, bairro, entrega e textos "Minha opinião".
5. Texto de privacidade revisado por jurídico. Depoimentos, foto e CRECI na página Sobre.
6. Imagens: ainda não há galeria. Entram só de material de divulgação liberado.
7. Hospedagem: Workers Builds apontando para `site/`, comando `npm run build`, domínio `corretormarcojunior.com.br`.
