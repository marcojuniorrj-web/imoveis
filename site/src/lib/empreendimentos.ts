import type { CollectionEntry } from 'astro:content';

export type Emp = CollectionEntry<'empreendimentos'>;
export type Grupo = 'barra' | 'barra-olimpica' | 'recreio' | 'zona-sul' | 'centro' | 'a-confirmar';

export const GRUPOS: Record<Grupo, string> = {
  'barra': 'Barra da Tijuca',
  'barra-olimpica': 'Barra Olímpica',
  'recreio': 'Recreio',
  'zona-sul': 'Zona Sul',
  'centro': 'Centro',
  'a-confirmar': 'Bairro a confirmar',
};
/** Grupos que formam comparativo. Produto sem bairro confirmado nunca entra na comparação de outro. */
export const GRUPOS_COMPARAVEIS: Grupo[] = ['barra', 'barra-olimpica', 'recreio', 'zona-sul', 'centro'];

export const brl = (v?: number) =>
  v == null ? '—' : v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
export const num1 = (v?: number) => (v == null ? '—' : v.toLocaleString('pt-BR', { maximumFractionDigits: 1 }));

const COMPACTAS = ['studio', '1q', 'flat'];
export const ehCompacta = (q: string) => COMPACTAS.includes(q);

/** Finalidades presentes no empreendimento (calculadas pelas tipologias). */
export function finalidades(e: Emp): Set<'morar' | 'investir'> {
  const s = new Set<'morar' | 'investir'>();
  for (const t of e.data.tipologias) {
    if (t.finalidade === 'ambos') { s.add('morar'); s.add('investir'); }
    else s.add(t.finalidade);
  }
  return s;
}
export const serveParaInvestir = (e: Emp) => finalidades(e).has('investir');
export const serveParaMorar = (e: Emp) => finalidades(e).has('morar');

export function menorPreco(e: Emp, so?: (q: string) => boolean): number | undefined {
  const ps = e.data.tipologias
    .filter((t) => (so ? so(t.quartos) : true) && t.a_partir_de != null)
    .map((t) => t.a_partir_de as number);
  return ps.length ? Math.min(...ps) : undefined;
}

/** Menor tipologia de investimento (compacta ou 2q) com preço, usada no comparativo. */
export function tipologiaDeReferencia(e: Emp) {
  const cand = e.data.tipologias.filter((t) => t.finalidade !== 'morar' && t.a_partir_de != null);
  return cand.sort((a, b) => (a.a_partir_de as number) - (b.a_partir_de as number))[0];
}

/**
 * Comparativo: só produtos do mesmo grupo regional e da mesma faixa (compactas ou 2q),
 * e só com fonte e data de atualização. Ordenado por R$/m² (ou preço, se não houver área),
 * nunca com o produto em destaque sempre em primeiro.
 */
export function comparativo(todos: Emp[], atual: Emp, faixa: 'compactas' | '2q') {
  const ok = (q: string) => (faixa === 'compactas' ? ehCompacta(q) : q === '2q');
  const linhas = todos
    .filter((e) => e.data.grupo === atual.data.grupo && atual.data.grupo !== 'a-confirmar' && e.data.fonte && e.data.atualizado_em)
    .map((e) => {
      const t = e.data.tipologias
        .filter((x) => ok(x.quartos) && x.a_partir_de != null)
        .sort((a, b) => (a.a_partir_de as number) - (b.a_partir_de as number))[0];
      return t ? { e, t } : null;
    })
    .filter((x): x is { e: Emp; t: Emp['data']['tipologias'][number] } => x != null);
  const temM2 = linhas.every((l) => l.t.brl_por_m2 != null);
  linhas.sort((a, b) =>
    temM2 ? (a.t.brl_por_m2 as number) - (b.t.brl_por_m2 as number) : (a.t.a_partir_de as number) - (b.t.a_partir_de as number));
  return { linhas, temM2 };
}

/** Entrega de uma tipologia: a da fase dela, senão a geral do empreendimento. */
export const entregaDe = (e: Emp, t?: Emp['data']['tipologias'][number]) => t?.entrega ?? e.data.entrega;
/** Texto curto da entrega do empreendimento, citando o intervalo quando há fases. */
export const entregaResumo = (e: Emp) =>
  e.data.fases.length > 1 ? e.data.fases.map((f) => `${f.nome}: ${f.entrega}`).join(' · ') : e.data.entrega;
