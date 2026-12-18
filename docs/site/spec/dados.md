# Dados

O site não tem banco próprio. O conteúdo fica em arquivos versionados no repositório; os leads vão para o xaveco-crm.

## Conteúdo (arquivos)
`conteudo/empreendimentos/<slug>.md` com cabeçalho YAML:
| Campo | Tipo | Obrigatório | Observação |
|-------|------|-------------|------------|
| nome, construtora | texto | sim | |
| bairro | `barra` \| `recreio` \| `copacabana` \| `flamengo` \| `ipanema` (+ outros da Zona Sul) | sim | independente da finalidade |
| finalidade | `morar` \| `investir` \| `ambos` | calculado | eixo próprio, não depende do bairro. Calculada **por tipologia**: studio, 1 quarto e flat = `investir`; 2 quartos = `ambos` (aparece como morar e como investir); 3 quartos ou mais = `morar`. Um empreendimento pode ter várias. O Marco pode sobrescrever por empreendimento |
| sub_bairro | slug | sim | liga à página do sub-bairro |
| status | `lancamento` \| `em_obras` \| `pronto` \| `vendido` | sim | |
| tipologias | lista (quartos, m² mín./máx.) | sim | |
| a_partir_de | número (R$) | não | sem tabela vigente, fica em branco |
| entrega | mês/ano | sim | |
| fonte, atualizado_em | texto, data | sim | aparecem na página |
| imagens | lista (arquivo, legenda, fonte) | sim | material de divulgação liberado aos corretores (declarado pelo Marco em 11/12/2026); só de pastas de Imagens, Book, Decorado e Vídeos |
| faq | lista (pergunta, resposta) | não | |
| corpo | Markdown | sim | "Bizu do corretor" e detalhes |

`conteudo/bairros/<slug>.md` e `conteudo/guia/<slug>.md` seguem o mesmo padrão (título, descrição, data, corpo, FAQ).

## Lead (enviado ao xaveco-crm)
`POST /api/entrada/webhook/<token>` (contrato existente, campos aceitos: nome, telefone, email, interesse). O servidor do site envia:
```json
{ "nome": "...", "telefone": "...", "interesse": "Comprar para morar — Página: /lancamentos/xyz",
  "campanha": "site", "consentimento": "formulário do site, aceito em <data ISO>, texto v1" }
```
- O token fica só como segredo do Worker do site (`CRM_TOKEN`). Ele é criado no CRM com o nome "Site corretormarcojunior".
- Dedupe: o próprio CRM trata reenvio do mesmo telefone como reentrada.

## Regras
1. Preço só com tabela vigente; sem ela, "consulte".
2. `atualizado_em` com mais de 60 dias gera aviso no build (o Marco revisa).
3. Página de empreendimento vendido continua no ar (o SEO já conquistado não se perde).

## Comparativo regional (produtos de investimento)
Reaproveita o modelo do PDF (`dados/empreendimentos.json` e `gerador/build.js`): mesmos campos, mesma metodologia.
| Campo | Observação |
|-------|------------|
| a_partir_de, area_m2, brl_por_m2 | valor ÷ área privativa |
| entrega | previsão da tabela |
| fonte_tabela, atualizado_em | obrigatórios; sem eles o produto não entra no comparativo |
| estimativa_rentabilidade | % a.a. líquido **estimado**, com as premissas da página de metodologia (ocupação, diária por m², custos) |
| grupo_comparacao | bairro + faixa de tipologia (ex.: "Barra · studio/1q"); o comparativo só mostra produtos do mesmo grupo. Barra da Tijuca, Barra Olímpica e Recreio são grupos separados (decisão do Marco, 2026-12-12; públicos distintos). Grupo regional **Centro** (Porto Maravilha, São Cristóvão e Cidade Nova): entra no `/investir` e compara entre si por faixa de tipologia; dados em `dados/centro-rascunho.json` |

## Regras de publicação (imagens e preço)
- **Imagens:** vêm só de material de divulgação liberado aos corretores. Ficam de fora: treinamento, pílulas de vendas, convenção, documentação, ranking de preços e qualquer arquivo interno.
- **Aviso em todo render:** "imagem ilustrativa". Todo anúncio mostra CRECI do Marco e o nome da incorporadora.
- **Preço:** o site mostra "a partir de", com data da tabela e fonte. Tabela completa, desconto e condição comercial vão por WhatsApp ou formulário, a menos que a incorporadora autorize a publicação (assumido: validar produto a produto).
- **Tabela promocional** nunca é o preço-base: usa-se a tabela padrão e a promoção entra como condição, com validade.
