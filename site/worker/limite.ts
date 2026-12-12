// Limite por IP no /api/lead. Usa o binding de rate limiting da Cloudflare (wrangler.jsonc → ratelimits).
export interface Limitador { limit(opcoes: { key: string }): Promise<{ success: boolean }> }

/** true = pode seguir. Sem binding (dev local) ou com erro do serviço, deixa passar para não perder lead legítimo. */
export async function dentroDoLimite(limitador: Limitador | undefined, ip: string | null): Promise<boolean> {
  if (!limitador) return true;
  try {
    const r = await limitador.limit({ key: ip ?? 'sem-ip' });
    return r.success;
  } catch {
    return true;
  }
}
