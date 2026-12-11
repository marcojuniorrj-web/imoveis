# Visão — site corretormarcojunior.com.br

Rascunho para aprovação do Marco (2026-12-11). Itens marcados (assumido) foram deduzidos e precisam de OK.

## Objetivo da aplicação
Site da imobiliária digital do Marco Junior, corretor autônomo, com **foco geográfico** em Barra da Tijuca e Recreio dos Bandeirantes, mais a Zona Sul onde houver produto de investimento, e **duas intenções de compra**: **morar** e **investir**. A intenção é definida pela **tipologia** do imóvel (studio, 1 quarto e flat = investir; 2 quartos = ambos; 3 ou mais = morar), não pelo bairro: há produto de investimento na Barra e no Recreio também. Existe para **atrair compradores pelo Google e pelas redes sociais sem pagar por clique** e transformar visitas em **leads qualificados dentro do xaveco-crm**.

## Problema que resolve
- Hoje o Marco depende de leads de terceiros (incorporadora, portais, imobiliária parceira). Sem canal próprio, não há carteira própria.
- Portais (Zap, VivaReal, QuintoAndar) dominam as buscas genéricas ("apartamento à venda Barra"). Um corretor sozinho não ganha delas; ganha na **cauda longa**: nome do lançamento, sub-bairro, comparativos e dúvidas de compra.
- O conteúdo das redes some em 48 horas. O site é onde ele acumula valor (SEO).

## Estratégia (o que muda o desenho)
1. **Lançamento primeiro, revenda depois.** O site nasce com páginas de lançamentos. A revenda entra quando houver imóveis captados (o comprador de lançamento que precisa vender o atual é o primeiro captador).
2. **Uma página por intenção de busca:** empreendimento, sub-bairro, comparativo, guia de compra.
3. **Conteúdo que só quem vive o mercado escreve:** opinião assinada, R$/m² comparado, prazo de entrega, o que pesa na escolha. Sem texto genérico de IA.
4. **Toda página termina numa ação:** WhatsApp com mensagem pronta ou formulário curto. Tudo cai no CRM.

## Métricas de sucesso
- (assumido) **90 dias:** 30 páginas no ar e indexadas; 10 leads orgânicos por mês.
- (assumido) **6 meses:** 40 leads orgânicos por mês; 3 visitas por mês vindas do site.
- (assumido) **Tempo de carregamento:** LCP < 2,5 s no celular (4G).
- Medição: Google Search Console (impressões, cliques, posição) + origem `site` no xaveco-crm.

## Escopo do MVP
- Home (quem é o Marco, bairros, lançamentos em destaque, contato).
- **Páginas de empreendimento** (5 a 10 lançamentos da Barra e do Recreio, mais os studios da Zona Sul já em `dados/empreendimentos.json`; cada um marcado como morar ou investir).
- **Seção /investir**: página própria para o investidor, que reúne os produtos de investimento (studios, compactos) de **todos os bairros**, com filtro por bairro. A home tem duas entradas: "Quero morar" e "Quero investir".
- **Páginas de sub-bairro** (Jardim Oceânico, Península, Barra Bonita, Recreio Pontal, Recreio Shopping) (assumido: lista a validar).
- **Guia/blog** com 3 artigos de estreia (ex.: "Comprar na planta na Barra: o que olhar no contrato", "Península ou Jardim Oceânico", "ITBI e custos de compra no Rio").
- Formulário curto e botão de WhatsApp em todas as páginas, com lead indo para o xaveco-crm.
- Página "Sobre" com CRECI, trajetória e depoimentos (com autorização).
- SEO técnico: sitemap, dados estruturados, URLs limpas, metas, Open Graph.
- Política de privacidade (LGPD) e consentimento no formulário.

## Fica para depois
- Revenda: cadastro de imóveis prontos com fotos (depende da fase 10 do xaveco-crm: prontos).
- Página de **captação** ("Quero vender meu imóvel") com avaliação (assumido: V1.1, quando a revenda começar).
- Simulador de financiamento.
- Simulador de rentabilidade do investidor (só depois de definir fonte e premissas; ver regra de comunicação abaixo).
- Anúncio pago (Meta/Google) apontando para as páginas.
- SDR no WhatsApp (sistema separado; V2).

## Fora do escopo
- Portal com busca de milhares de imóveis (não compete com os portais).
- Login de cliente.
- Publicar preço ou condição sem tabela vigente da incorporadora.

## Restrições
- **Domínio:** `corretormarcojunior.com.br` (já ativo na Cloudflare). O subdomínio `xaveco.` continua apontando para a Roleta.
- **Orçamento:** baixo. Hospedagem gratuita (Cloudflare).
- **Operação:** o Marco sozinho. Publicar uma página nova precisa levar **menos de 30 minutos**.
- **Regras do CRECI/COFECI:** CRECI visível; nada de preço ou promessa sem fonte; material da incorporadora só com autorização de uso.
- **LGPD:** consentimento explícito no formulário; dados só no CRM.

## Riscos
- **SEO é lento** (3 a 6 meses para ter volume). Mitigação: a Roleta e as redes geram conversa nesse meio-tempo.
- **Conteúdo desatualizado** (preço e estoque mudam). Mitigação: toda página mostra "atualizado em" e a fonte; preço sempre "a partir de".
- **Imagens das incorporadoras:** uso só com autorização; registrar a fonte.

## Regra de comunicação de investimento
- Nada de "rentabilidade garantida", "retorno de X% ao ano" ou comparação com renda fixa sem premissas escritas, fonte e data. (assumido) Se o produto vender cota de renda de aluguel/administração, pode caracterizar oferta de contrato de investimento coletivo (CVM): validar com a incorporadora e com jurídico antes de publicar qualquer número de retorno.
- Cada página de investimento mostra: preço, R$/m², tabela vigente, estimativa de diária/ocupação **com a fonte** e o aviso de que é estimativa.
- Dois públicos, duas conversas: o lead de morar e o de investir entram no CRM com `interesse` distinto, para não receber o mesmo roteiro.
- **Concorrente no comparativo:** só entra produto com tabela e data de fonte; se a construtora não autorizar o uso do nome ou da imagem, entra só o dado de tabela, sem imagem (assumido: validar).
