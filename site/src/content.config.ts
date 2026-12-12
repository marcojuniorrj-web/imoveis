import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const tipologia = z.object({
  nome: z.string(),
  quartos: z.string(), // studio | 1q | 2q | 3q | 4q | 5q | flat
  area_m2: z.number().optional(),
  a_partir_de: z.number().optional(),
  brl_por_m2: z.number().optional(),
  finalidade: z.enum(['morar', 'investir', 'ambos']),
  fase: z.string().optional(), // nome da fase/torre/bloco, quando o empreendimento tem entregas diferentes
  entrega: z.string().optional(), // sobrepõe a entrega geral para esta tipologia
});

const fase = z.object({ nome: z.string(), entrega: z.string(), detalhe: z.string().optional() });

const empreendimentos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/empreendimentos' }),
  schema: z.object({
    nome: z.string(),
    construtora: z.string().optional(),
    grupo: z.enum(['barra', 'barra-olimpica', 'recreio', 'zona-sul', 'centro', 'a-confirmar']),
    bairro: z.string().optional(), // texto de exibição; vazio = a confirmar
    endereco: z.string().optional(),
    status: z.enum(['lancamento', 'em_obras', 'pronto', 'vendido']).default('lancamento'),
    tipologias: z.array(tipologia),
    entrega: z.string().optional(),
    fases: z.array(fase).default([]), // entregas por fase; quando há, a página mostra cada uma
    fonte: z.string().optional(),
    atualizado_em: z.string().optional(),
    estimativa_rentabilidade: z.number().optional(),
    avisos: z.array(z.string()).default([]),
    faq: z.array(z.object({ pergunta: z.string(), resposta: z.string() })).default([]),
    rascunho: z.boolean().default(true),
  }),
});

const textoSimples = z.object({
  titulo: z.string(),
  descricao: z.string(),
  data: z.string().optional(),
  rascunho: z.boolean().default(true),
  faq: z.array(z.object({ pergunta: z.string(), resposta: z.string() })).default([]),
});

const bairros = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/bairros' }),
  schema: textoSimples.extend({ grupo: z.enum(['barra', 'barra-olimpica', 'recreio', 'zona-sul', 'centro', 'a-confirmar']) }),
});

const guia = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guia' }),
  schema: textoSimples,
});

export const collections = { empreendimentos, bairros, guia };
