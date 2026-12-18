# Site corretormarcojunior.com.br (esqueleto)

Astro estático + Worker da Cloudflare só para o formulário (`/api/lead`). Spec em `../docs/site/spec/`.

## Rodar
```bash
cd site && npm install
npm run dev      # gera o conteúdo a partir de ../dados/*.json e abre o Astro
npm run build    # gera dist/
npm test         # valida o formulário (Worker)
```

## Como o conteúdo nasce (Bizu do corretor)
`scripts/gerar-conteudo.mjs` lê `dados/barra-recreio-rascunho.json`, `dados/centro-rascunho.json` e `dados/empreendimentos.json` e grava `src/content/empreendimentos/<slug>.md`.
Os dados são regravados a cada execução; **o "Bizu do corretor" (texto abaixo dos dados em cada .md) é preservado**. Todo empreendimento nasce com `"rascunho": true`; troque para `false` só depois de conferir os números.

## Trava de publicação
Enquanto `PUBLIC_PUBLICAR` não for `true`, o site inteiro sai com `noindex`, `robots.txt` bloqueando tudo e faixa vermelha de rascunho. Mesmo publicado, páginas com `rascunho: true` continuam `noindex`.

## De onde vem cada lead
- `src/lib/origem.ts` guarda no navegador (90 dias) UTMs, gclid/fbclid e o domínio de quem mandou o visitante. A última visita com origem vence; visita direta não apaga.
- Formulário: a origem vai junto para `/api/lead` → webhook do CRM, que calcula o canal (Google Ads, Meta Ads, orgânico, IA, direto…).
- WhatsApp: o clique põe `(ref. XXXXX)` na mensagem e manda `/api/clique` → CRM (sem nome nem telefone). O corretor digita o código ao cadastrar o cliente no CRM e o lead herda a origem.
- Anúncios: use sempre `utm_source`, `utm_medium=cpc` e `utm_campaign` nos links (Google com auto-tagging já manda gclid).

## Antes de ir ao ar (pendências)
1. Turnstile: criar o widget no painel Cloudflare para corretormarcojunior.com.br; sitekey em `PUBLIC_TURNSTILE_SITEKEY` (`.env`) e `wrangler secret put TURNSTILE_SECRET`. **Sem o segredo, `/api/lead` responde 503** (de propósito). Na sua máquina, `.dev.vars` com `TURNSTILE_OPCIONAL=1`.
2. CRM: no repo xaveco-crm, aplicar a migração 0022 e rodar `node scripts/criar-token-entrada.mjs --empresa "Equipe MJ" --nome "Site corretormarcojunior" --origem site`; gravar o token com `wrangler secret put CRM_TOKEN`. `CRM_URL` já aponta para `https://app.xavecocrm.com.br`.
3. Domínio: `routes` em `wrangler.jsonc` liga `corretormarcojunior.com.br` e `www` ao Worker no deploy. A zona precisa estar na mesma conta Cloudflare (se o domínio está em outro provedor, trocar os nameservers no Registro.br primeiro). www redireciona para o domínio principal.
4. Conferir os números de cada empreendimento, bairro, entrega e textos "Bizu do corretor" (`rascunho: false` só depois).
5. Texto de privacidade (inclui a parte de origem da visita) revisado por jurídico. Depoimentos, foto e CRECI na página Sobre.
6. Imagens: ainda não há galeria. Entram só de material de divulgação liberado.
7. Hospedagem: Workers Builds apontando para `site/`, comando `npm run build`.
8. Teste de ponta a ponta antes de `PUBLIC_PUBLICAR=true`: formulário pelo celular com `?utm_source=teste&utm_medium=cpc&utm_campaign=teste` → lead no CRM com canal e campanha; clique no WhatsApp → código ref. → cadastro no CRM com o ref.
