import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { loadEnv } from 'vite';

// Com PUBLIC_SO_CONFERIDOS=true estas listas podem virar redirecionamento para a home: fora do sitemap.
const soConferidos = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '').PUBLIC_SO_CONFERIDOS === 'true';
const redirecionadas = soConferidos ? ['/lancamentos', '/investir', '/investir/metodologia', '/guia'] : [];

export default defineConfig({
  site: 'https://corretormarcojunior.com.br',
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [sitemap({ filter: (page) => !page.includes('/obrigado') && !redirecionadas.some((r) => page.endsWith(r)) })],
});
