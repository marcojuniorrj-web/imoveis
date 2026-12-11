// Gera src/content/empreendimentos/<slug>.md a partir dos JSONs em ../dados.
// Os campos de dados são sempre regravados; o corpo (a "Minha opinião") é preservado se o arquivo já existe.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const saida = join(raiz, 'site', 'src', 'content', 'empreendimentos');
mkdirSync(saida, { recursive: true });
const ler = (f) => JSON.parse(readFileSync(join(raiz, 'dados', f), 'utf8'));

const finalidadeDe = (q) => (['studio', '1q', 'flat'].includes(q) ? 'investir' : q === '2q' ? 'ambos' : 'morar');
const quartosDe = (txt = '') => {
  const t = txt.toLowerCase();
  if (t.includes('studio') || t.includes('loft')) return 'studio';
  if (t.includes('flat')) return 'flat';
  const m = t.match(/(\d)\s*q/);
  return m ? `${m[1]}q` : '2q';
};
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);
const limpa = (o) => JSON.parse(JSON.stringify(o)); // remove undefined

const itens = [];

// Barra e Recreio (rascunho de tabelas)
const br = ler('barra-recreio-rascunho.json');
for (const e of br.empreendimentos) {
  const nomeBairro = /confirmar/i.test(e.bairro ?? '') || !e.bairro ? undefined : e.bairro;
  itens.push({
    slug: e.id,
    fm: {
      nome: e.nome, grupo: 'barra-recreio', bairro: nomeBairro, endereco: e.endereco,
      tipologias: e.tipologias.map((t) => ({
        nome: t.tipologia, quartos: String(t.quartos).toLowerCase(), area_m2: num(t.area_m2),
        a_partir_de: num(t.a_partir_de_brl), brl_por_m2: num(t.brl_por_m2),
        finalidade: t.finalidade ?? finalidadeDe(String(t.quartos).toLowerCase()),
      })),
      entrega: e.entrega ?? undefined, fonte: e.fonte_drive, atualizado_em: e.tabela_validade,
      avisos: e.avisos ?? [],
    },
  });
}

// Centro (Cury)
const ce = ler('centro-rascunho.json');
for (const e of ce.empreendimentos) {
  itens.push({
    slug: e.id,
    fm: {
      nome: e.nome, construtora: ce.incorporadora, grupo: 'centro', bairro: e.bairro, endereco: e.endereco,
      tipologias: e.tipologias.map((t) => ({
        nome: t.tipologia, quartos: t.quartos, a_partir_de: num(t.a_partir_de_brl), finalidade: t.finalidade,
      })),
      entrega: e.entrega, fonte: ce.fonte, atualizado_em: e.tabela_validade, avisos: e.avisos ?? [],
    },
  });
}

// Zona Sul (PDF de studios)
const zs = ler('empreendimentos.json');
for (const e of zs.empreendimentos) {
  itens.push({
    slug: e.id,
    fm: {
      nome: e.nome, construtora: e.marca, grupo: 'zona-sul', bairro: e.bairro,
      tipologias: [{ nome: 'Studio', quartos: 'studio', area_m2: num(e.area_m2), a_partir_de: num(e.studio_a_partir_de_brl), brl_por_m2: num(e.brl_por_m2), finalidade: 'investir' }],
      entrega: e.entrega_prevista, fonte: e.fonte_drive, atualizado_em: 'dez/2026',
      avisos: e.observacoes ? [e.observacoes] : [],
    },
  });
}

const corpoPadrao = '\n<!-- Minha opinião: para quem serve, pontos de atenção. Escrever em primeira pessoa. -->\n';
let n = 0;
for (const { slug, fm } of itens) {
  const arq = join(saida, `${slug}.md`);
  let corpo = corpoPadrao;
  let rascunho = true;
  if (existsSync(arq)) {
    const atual = readFileSync(arq, 'utf8');
    const m = atual.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    if (m) {
      corpo = m[2];
      try { rascunho = JSON.parse(m[1]).rascunho ?? true; } catch { /* mantém rascunho */ }
    }
  }
  const dados = limpa({ ...fm, rascunho });
  writeFileSync(arq, `---\n${JSON.stringify(dados, null, 2)}\n---\n${corpo}`);
  n++;
}
console.log(`Gerados ${n} empreendimentos.`);
