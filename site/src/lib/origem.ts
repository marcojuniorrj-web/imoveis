// De onde veio o visitante (para saber qual canal traz lead). Roda no navegador.
// Guarda no localStorage, por 90 dias, as UTMs, os ids de clique de anúncio e o domínio de quem mandou o visitante.
// Regra: a última visita com origem conhecida vence; visita direta não apaga a origem anterior.
// Sem dado pessoal: nome e telefone nunca passam por aqui.

export const CAMPOS_URL = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'gbraid', 'wbraid', 'fbclid', 'ttclid'] as const;
const CHAVE = 'mj_origem';
const VALIDADE_MS = 90 * 864e5;

export type Origem = Partial<Record<(typeof CAMPOS_URL)[number] | 'referencia' | 'entrada', string>>;

/** Função pura (testável): lê a URL e o referrer da visita atual. Devolve null se a visita não traz origem. */
export function origemDaVisita(href: string, referrer: string, hostProprio: string): Origem | null {
  const url = new URL(href);
  const o: Origem = {};
  for (const c of CAMPOS_URL) {
    const v = url.searchParams.get(c);
    if (v) o[c] = v.slice(0, 200);
  }
  let ref = '';
  try { ref = referrer ? new URL(referrer).hostname.toLowerCase() : ''; } catch { ref = ''; }
  const proprio = (h: string) => h.replace(/^www\./, '') === hostProprio.replace(/^www\./, '');
  if (ref && !proprio(ref)) o.referencia = ref;
  if (!Object.keys(o).length) return null;
  o.entrada = url.pathname.slice(0, 200);
  return o;
}

export function registrarVisita(): void {
  try {
    const nova = origemDaVisita(location.href, document.referrer, location.hostname);
    if (nova) localStorage.setItem(CHAVE, JSON.stringify({ ...nova, em: Date.now() }));
  } catch { /* navegador sem localStorage: segue sem origem */ }
}

export function origemGuardada(): Origem {
  try {
    const o = JSON.parse(localStorage.getItem(CHAVE) || 'null');
    if (!o || Date.now() - Number(o.em) > VALIDADE_MS) return {};
    delete o.em;
    return o;
  } catch { return {}; }
}

/** Código curto que vai na mensagem do WhatsApp (sem 0/O/1/I para o cliente não confundir). */
export function novoRef(): string {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const b = crypto.getRandomValues(new Uint8Array(5));
  return Array.from(b, (x) => A[x % A.length]).join('');
}
