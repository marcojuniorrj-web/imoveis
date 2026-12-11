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

/** Corpo enviado ao webhook do xaveco-crm (contrato existente: nome, telefone, interesse, campanha, consentimento). */
export function corpoCRM(l: LeadEntrada, agoraISO: string) {
  return {
    nome: l.nome,
    telefone: l.telefone,
    interesse: l.pagina ? `${l.interesse} — Página: ${l.pagina}` : l.interesse,
    campanha: 'site',
    consentimento: `formulário do site, aceito em ${agoraISO}, texto v1`,
  };
}
