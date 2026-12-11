# Arquitetura

## Tecnologias
| Camada | Escolha | Por quê |
|--------|---------|---------|
| Gerador do site | **Astro** (saída estática) com coleções de conteúdo em Markdown | HTML puro e rápido (bom para SEO), conteúdo em arquivos, sem banco |
| Hospedagem | **Cloudflare Workers** com assets estáticos, domínio `corretormarcojunior.com.br` | Grátis, mesma conta e mesma stack do José e do Xaveco |
| Formulário | Rota `POST /api/lead` no Worker → valida, checa Turnstile, repassa ao webhook do xaveco-crm | Esconde o token do CRM; anti-spam |
| Anti-spam | Cloudflare Turnstile | Grátis e sem quebra-cabeça para o visitante |
| Imagens | Otimização no build (AVIF/WebP, tamanhos responsivos) | Core Web Vitals |
| Métricas | Google Search Console + Cloudflare Web Analytics (sem cookies) | Sem banner de cookies |
| Publicação | Push na `main` → build → deploy (Workers Builds) | O Marco publica editando arquivos |

## Organização
```
site/
  src/content/{empreendimentos,bairros,guia}/   conteúdo em Markdown
  src/pages/                                    rotas (home, listas, [slug])
  src/components/                               cartões, galeria, formulário, FAQ, WhatsApp
  src/layouts/                                  base com SEO (metas, schema, OG)
  worker/                                       rota /api/lead (Turnstile + repasse ao CRM)
  public/                                       logo, ícones, robots.txt
```

## Segurança e LGPD
- Segredos `CRM_TOKEN` e `TURNSTILE_SECRET` só no Worker.
- `/api/lead`: valida campos (tamanho, formato do celular), limita por IP e só aceita o próprio domínio (Origin).
- Nenhum dado do lead fica no site nem em log.
- Política de privacidade com finalidade, base legal (consentimento) e canal para pedir exclusão.

## Ligação com o resto do ecossistema
```
Site ──/api/lead──> xaveco-crm (origem: site) ──leitura──> José (resumo da manhã)
Roleta Xaveco ──Interessado──> xaveco-crm
```

## Decisões em aberto para o Marco
1. Lista dos **5 a 10 lançamentos** da estreia (com tabela vigente e autorização de imagens).
2. Lista final dos **sub-bairros**.
3. **Depoimentos** de clientes que autorizem o uso.
4. Onde fica o código: pasta `site/` neste repositório (recomendado: o conteúdo e o gerador de PDFs dividem dados e marca) ou um repositório novo.
