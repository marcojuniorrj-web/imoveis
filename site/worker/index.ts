import { validarLead, corpoCRM } from './validar.ts';
import { dentroDoLimite, type Limitador } from './limite.ts';

interface Env {
  ASSETS: { fetch(req: Request): Promise<Response> };
  CRM_URL: string;            // var: https://<host do xaveco-crm>
  CRM_TOKEN: string;          // segredo: token do webhook "Site corretormarcojunior"
  TURNSTILE_SECRET: string;   // segredo
  ALLOWED_ORIGIN: string;     // var: https://corretormarcojunior.com.br
  LEAD_LIMITER?: Limitador;   // binding de rate limiting (wrangler.jsonc)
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
      body: JSON.stringify(corpoCRM(v.lead, new Date().toISOString())),
    });
  } catch {
    return json({ erro: 'crm' }, 502); // CRM fora do ar ou CRM_URL inválida
  }
  // Nenhum dado do lead em log
  if (!r.ok) return json({ erro: 'crm' }, 502);
  return json({ ok: true });
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname === '/api/lead') return tratarLead(req, env);
    return env.ASSETS.fetch(req);
  },
};
