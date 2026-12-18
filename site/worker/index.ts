import { validarLead, corpoCRM, origemSegura, validarClique } from './validar.ts';
import { dentroDoLimite, type Limitador } from './limite.ts';

interface Env {
  ASSETS: { fetch(req: Request): Promise<Response> };
  CRM_URL: string;            // var: https://<host do xaveco-crm>
  CRM_TOKEN: string;          // segredo: token do webhook "Site corretormarcojunior"
  TURNSTILE_SECRET: string;   // segredo
  ALLOWED_ORIGIN: string;     // var: https://corretormarcojunior.com.br
  LEAD_LIMITER?: Limitador;   // binding de rate limiting (wrangler.jsonc)
  CLIQUE_LIMITER?: Limitador; // idem, para os cliques no WhatsApp
  TURNSTILE_OPCIONAL?: string; // "1" só em desenvolvimento local (.dev.vars): sem segredo, não checa
}

const json = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { 'content-type': 'application/json; charset=utf-8' } });

async function turnstileOk(token: string, secret: string, ip: string | null): Promise<boolean> {
  const f = new FormData();
  f.set('secret', secret); f.set('response', token);
  if (ip) f.set('remoteip', ip);
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: f });
  const j = (await r.json()) as { success?: boolean };
  return j.success === true;
}

async function tratarLead(req: Request, env: Env): Promise<Response> {
  if (req.method !== 'POST') return json({ erro: 'método' }, 405);
  // Só aceita o próprio domínio
  const origem = req.headers.get('origin');
  if (!origem || origem !== env.ALLOWED_ORIGIN) return json({ erro: 'origem' }, 403);

  // Limite por IP (antes de ler o corpo, Turnstile ou CRM)
  if (!(await dentroDoLimite(env.LEAD_LIMITER, req.headers.get('cf-connecting-ip')))) {
    return new Response(JSON.stringify({ erro: 'muitas-tentativas' }), { status: 429, headers: { 'content-type': 'application/json; charset=utf-8', 'retry-after': '60' } });
  }

  const ct = req.headers.get('content-type') ?? '';
  let campos: Record<string, unknown>;
  try {
    campos = ct.includes('application/json') ? await req.json() : Object.fromEntries((await req.formData()).entries());
  } catch { return json({ erro: 'corpo' }, 400); }

  const v = validarLead(campos);
  if (!v.ok) {
    // robô: responde como sucesso para não dar pista
    return v.motivo === 'honeypot' ? json({ ok: true }) : json({ erro: v.motivo }, 400);
  }

  // Antirrobô obrigatório em produção: sem o segredo gravado, recusa em vez de deixar passar.
  if (!env.TURNSTILE_SECRET && env.TURNSTILE_OPCIONAL !== '1') return json({ erro: 'configuracao' }, 503);
  if (env.TURNSTILE_SECRET) {
    const token = String(campos['cf-turnstile-response'] ?? '');
    if (!token || !(await turnstileOk(token, env.TURNSTILE_SECRET, req.headers.get('cf-connecting-ip')))) {
      return json({ erro: 'turnstile' }, 400);
    }
  }

  let r: Response;
  try {
    r = await fetch(`${env.CRM_URL}/api/entrada/webhook/${env.CRM_TOKEN}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(corpoCRM(v.lead, new Date().toISOString(), origemSegura(campos))),
    });
  } catch {
    return json({ erro: 'crm' }, 502); // CRM fora do ar ou CRM_URL inválida
  }
  // Nenhum dado do lead em log
  if (!r.ok) return json({ erro: 'crm' }, 502);
  return json({ ok: true });
}

// Clique no botão do WhatsApp (navigator.sendBeacon). Repassa ao CRM só ref., página e origem da visita.
async function tratarClique(req: Request, env: Env): Promise<Response> {
  if (req.method !== 'POST') return json({ erro: 'método' }, 405);
  if (req.headers.get('origin') !== env.ALLOWED_ORIGIN) return json({ erro: 'origem' }, 403);
  if (!(await dentroDoLimite(env.CLIQUE_LIMITER, req.headers.get('cf-connecting-ip')))) return json({ erro: 'muitas-tentativas' }, 429);
  const texto = await req.text();
  if (texto.length > 4000) return json({ erro: 'corpo' }, 413);
  let campos: Record<string, unknown>;
  try { campos = JSON.parse(texto); } catch { return json({ erro: 'corpo' }, 400); }
  const v = validarClique(campos ?? {});
  if (!v.ok) return json({ erro: v.motivo }, 400);
  try {
    const r = await fetch(`${env.CRM_URL}/api/entrada/clique/${env.CRM_TOKEN}`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(v.clique),
    });
    if (!r.ok) return json({ erro: 'crm' }, 502);
  } catch { return json({ erro: 'crm' }, 502); }
  return new Response(null, { status: 204 });
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    // Um endereço só: www vai para o domínio principal (o formulário só aceita a origem principal).
    if (url.hostname.startsWith('www.')) {
      url.hostname = url.hostname.slice(4);
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname === '/api/lead') return tratarLead(req, env);
    if (url.pathname === '/api/clique') return tratarClique(req, env);
    return env.ASSETS.fetch(req);
  },
};
