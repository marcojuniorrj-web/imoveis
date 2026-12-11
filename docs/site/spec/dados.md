# Dados

O site não tem banco próprio. O conteúdo fica em arquivos versionados no repositório; os leads vão para o xaveco-crm.

## Conteúdo (arquivos)
`conteudo/empreendimentos/<slug>.md` com cabeçalho YAML:
| Campo | Tipo | Obrigatório | Observação |
|-------|------|-------------|------------|
| nome, construtora | texto | sim | |
| bairro | `barra` \| `recreio` \| `copacabana` \| `flamengo` \| `ipanema` (+ outros da Zona Sul) | sim | independente da finalidade |
| finalidade | `morar` \| `investir` \| `ambos` | calculado | eixo próprio, não depende do bairro. Calculada **por tipologia** (quartos): studio e 1 quarto = `investir`; 2 quartos = `ambos`; 3 quartos ou mais = `morar`. Um empreendimento pode ter várias. O Marco pode sobrescrever por empreendimento |
| sub_bairro | slug | sim | liga à página do sub-bairro |
| status | `lancamento` \| `em_obras` \| `pronto` \| `vendido` | sim | |
| tipologias | lista (quartos, m² mín./máx.) | sim | |
| a_partir_de | número (R$) | não | sem tabela vigente, fica em branco |
| entrega | mês/ano | sim | |
| fonte, atualizado_em | texto, data | sim | aparecem na página |
| imagens | lista (arquivo, legenda, fonte) | sim | uso autorizado |
| faq | lista (pergunta, resposta) | não | |
| corpo | Markdown | sim | "Minha opinião" e detalhes |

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
