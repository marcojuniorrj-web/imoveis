// Validação do formulário de lead (função pura, testável sem Cloudflare).
export const INTERESSES = ['Comprar para morar', 'Investir', 'Vender meu imóvel'] as const;

export interface LeadEntrada {
  nome: string;
  telefone: string; // só dígitos, com DDD (10 ou 11), sem 55
  interesse: string;
  pagina: string;
}

export type Resultado = { ok: true; lead: LeadEntrada } | { ok: false; motivo: string };

export function telefoneBR(bruto: string): string | null {
  let d = bruto.replace(/\D/g, '');
  if (d.startsWith('55') && d.length >= 12) d = d.slice(2);
  if (d.length === 11 && d[2] === '9') return d;
  if (d.length === 10) return d;
  return null;
}

export function validarLead(campos: Record<string, unknown>): Resultado {
  const txt = (k: string) => (typeof campos[k] === 'string' ? (campos[k] as string).trim() : '');
  if (txt('site')) return { ok: false, motivo: 'honeypot' }; // campo escondido preenchido = robô
  const nome = txt('nome');
  if (nome.length < 2 || nome.length > 100) return { ok: false, motivo: 'nome' };
  const telefone = telefoneBR(txt('telefone'));
  if (!telefone) return { ok: false, motivo: 'telefone' };
  const interesse = txt('interesse') || INTERESSES[0];
  if (!(INTERESSES as readonly string[]).includes(interesse)) return { ok: false, motivo: 'interesse' };
  if (!txt('consentimento')) return { ok: false, motivo: 'consentimento' };
  const pagina = txt('pagina').slice(0, 200);
  if (pagina && !pagina.startsWith('/')) return { ok: false, motivo: 'pagina' };
  return { ok: true, lead: { nome, telefone, interesse, pagina } };
}

// De onde veio o visitante (preenchido no navegador por src/lib/origem.ts). Só campos conhecidos, curtos e sem espaço estranho.
export const CAMPOS_ORIGEM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'gbraid', 'wbraid', 'fbclid', 'ttclid', 'referencia', 'entrada'] as const;
export type Origem = Partial<Record<(typeof CAMPOS_ORIGEM)[number], string>>;

export function origemSegura(campos: Record<string, unknown>): Origem {
  const o: Origem = {};
  for (const c of CAMPOS_ORIGEM) {
    const v = typeof campos[c] === 'string' ? (campos[c] as string).trim().slice(0, 200) : '';
    if (!v || /[\u0000-\u001f<>]/.test(v)) continue;
    if (c === 'referencia' && !/^[a-z0-9.-]{1,120}$/i.test(v)) continue;
    if (c === 'entrada' && !v.startsWith('/')) continue;
    o[c] = v;
  }
  return o;
}

export const REF_VALIDO = /^[A-HJ-NP-Z2-9]{5}$/;

/** Clique no WhatsApp: só o código ref., a página e a origem. Nome/telefone, se vierem, são descartados. */
export function validarClique(campos: Record<string, unknown>): { ok: true; clique: Origem & { ref: string; pagina: string } } | { ok: false; motivo: string } {
  const ref = typeof campos.ref === 'string' ? campos.ref : '';
  if (!REF_VALIDO.test(ref)) return { ok: false, motivo: 'ref' };
  const pagina = typeof campos.pagina === 'string' ? campos.pagina.slice(0, 200) : '';
  if (pagina && !pagina.startsWith('/')) return { ok: false, motivo: 'pagina' };
  return { ok: true, clique: { ...origemSegura(campos), ref, pagina } };
}

/** Corpo enviado ao webhook do xaveco-crm (contrato existente: nome, telefone, interesse, campanha, consentimento). */
export function corpoCRM(l: LeadEntrada, agoraISO: string, origem: Origem = {}) {
  return {
    nome: l.nome,
    telefone: l.telefone,
    interesse: l.pagina ? `${l.interesse} — Página: ${l.pagina}` : l.interesse,
    pagina: l.pagina,
    // Sem utm_campaign o CRM usa o nome do endereço de entrada ("Site corretormarcojunior"). O canal é calculado no CRM.
    ...origem,
    consentimento: `formulário do site, aceito em ${agoraISO}, texto v1`,
  };
}
