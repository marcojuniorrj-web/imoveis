# Telas

## Mapa de navegação
```
/                          Home
/lancamentos               Lista de lançamentos (filtro por bairro e finalidade)
/investir                  Produtos de investimento de todos os bairros (filtro por bairro e tipologia)
/lancamentos/<slug>        Página do empreendimento
/bairros/<slug>            Página do sub-bairro
/guia                      Lista de artigos
/guia/<slug>               Artigo
/sobre                     Quem é o Marco (CRECI, trajetória, depoimentos)
/contato                   Formulário e WhatsApp
/privacidade               Política de privacidade
/obrigado                  Confirmação do envio
```

## Telas
### Home
- **Objetivo:** em 5 segundos, dizer quem é e o que faz ("Lançamentos para morar e para investir na Barra, no Recreio e na Zona Sul, com quem acompanha esse mercado há 15 anos").
- **Elementos:** headline, foto do Marco, 3 lançamentos em destaque, chips dos sub-bairros, 2 artigos, prova social (1º lugar em vendas na Lopes, 15 anos), contato.
- **Ações:** WhatsApp (fixo no rodapé no celular), ver lançamento, ver bairro.

### Empreendimento
- **Elementos:** nome, construtora, bairro e sub-bairro; galeria (fachada, áreas comuns, plantas); quadro rápido (tipologias, m², a partir de, R$/m², entrega, vagas); localização (mapa estático + tempo até praia, metrô, shopping); **"Bizu do corretor"** (parágrafo assinado: para quem serve, pontos de atenção); FAQ (3 a 5 perguntas); "atualizado em" e fonte; formulário + WhatsApp com mensagem pronta.
- **Estados:** "Vendido" ou "Últimas unidades" quando aplicável (a página continua no ar e aponta para similares).
- **SEO:** título "Nome do empreendimento: plantas, preço e entrega | Barra da Tijuca"; schema `Residence`/`Product` + `FAQPage` + `BreadcrumbList`.

### Sub-bairro
- **Elementos:** perfil do sub-bairro (quem mora, ruas, serviços, praia, transporte), faixa de R$/m², lançamentos do sub-bairro, comparação com os vizinhos, FAQ, formulário.

### Artigo do guia
- **Elementos:** título, data, autor (Marco), índice, corpo, CTA no meio e no fim, artigos relacionados.

### Contato / formulário (em todas as páginas)
- **Campos:** nome, celular (WhatsApp), "o que procura" (lista: comprar para morar, investir, vender meu imóvel) e checkbox de consentimento.
- **Estados:** enviando, enviado (vai para /obrigado), erro ("não foi possível enviar; fale no WhatsApp", com o botão).

## Identidade visual
- Cores de `marca/identidade.md`: azul petróleo `#022B3A`, bege dourado `#BFA58A`, branco.
- Tipografia: serifada nos títulos, sem serifa no corpo.
- Tom de voz: consultor experiente e direto. Primeira pessoa ("eu visitei", "na minha opinião"). Nada de "o melhor imóvel da sua vida".
- Celular primeiro: 80%+ das visitas (assumido).

## Bloco "Comparativo da região" (páginas de produto de investimento)
- **Onde:** em toda página de empreendimento com `finalidade` investir ou ambos, e em `/investir`.
- **Conteúdo:** tabela com o produto em destaque e os outros da mesma região e tipologia (nome, construtora, a partir de, m², R$/m², entrega, rentabilidade estimada), gráfico preço × retorno e 2 ou 3 destaques com a opinião do Marco.
- **Regras:** todo número mostra fonte e data da tabela; rentabilidade sempre rotulada "estimativa, não garantia", com link para a página "Como estimamos"; o produto do Marco não aparece sempre em primeiro lugar (ordenar por R$/m²).
- **Página `/investir/metodologia`:** premissas e aviso, no mesmo texto do PDF.
