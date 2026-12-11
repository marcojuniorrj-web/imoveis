# Usuários e histórias

## Perfis
| Perfil | Quem é | O que quer |
|--------|--------|------------|
| **Comprador de lançamento** | Família ou casal, 30 a 55 anos, renda alta, pesquisando no celular | Entender o empreendimento, preço, entrega e o bairro antes de falar com alguém |
| **Investidor** | Comprador de unidade para renda ou valorização, às vezes de fora do Rio | Números: R$/m², entrega, potencial de locação |
| **Proprietário** (V1.1) | Quem quer vender o imóvel atual | Avaliação e um corretor de confiança |
| **Marco** (administrador) | Único editor | Publicar e atualizar páginas rápido e ver de onde vêm os leads |

## Histórias do MVP
1. Como comprador, busco o nome de um lançamento no Google e caio numa página que responde planta, metragem, preço a partir de, entrega e localização, sem precisar deixar meus dados para ver.
2. Como comprador, toco em "Falar no WhatsApp" e a conversa já abre com o nome do empreendimento.
3. Como comprador, deixo nome, celular e interesse num formulário de 3 campos e recebo a confirmação na hora.
4. Como comprador, comparo dois sub-bairros numa página e entendo qual combina comigo.
5. Como investidor, vejo o R$/m² do lançamento comparado com o do bairro.
6. Como Marco, o lead do site aparece no xaveco-crm em segundos, com a página de origem, e o José mostra no resumo da manhã.
7. Como Marco, publico um empreendimento novo preenchendo um arquivo de dados e as fotos, sem programar.
8. Como Marco, sei quantos leads cada página gerou no mês.

## Regras
- O formulário nunca expõe o token do CRM no navegador (o envio passa pelo servidor do site).
- Proteção anti-spam (Cloudflare Turnstile) sem atrito para o visitante.
- Todo lead leva `origem = site`, `pagina` e `consentimento` com data e texto aceito.
