// Gera src/content/empreendimentos/<slug>.md a partir dos JSONs em ../dados.
// Os campos de dados são sempre regravados; o corpo (a "Bizu do corretor") é preservado se o arquivo já existe.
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

// Barra e Recreio são públicos distintos. Sem bairro confirmado, o produto fica em 'a-confirmar' e fora de qualquer comparativo.
function grupoBR(bairro = '') {
  if (/confirmar/i.test(bairro) || !bairro) return 'a-confirmar';
  if (/ol[ií]mpica/i.test(bairro)) return 'barra-olimpica';
  if (/recreio/i.test(bairro)) return 'recreio';
  if (/barra/i.test(bairro)) return 'barra';
  return 'a-confirmar';
}
// "Barra (Rua X, 1)" → bairro "Barra", endereço "Rua X, 1"; remove "(pelo nome do masterplan)".
function separaBairro(bairro = '', endereco) {
  if (/confirmar/i.test(bairro) || !bairro) return { bairro: undefined, endereco };
  const inferido = /pelo nome/i.test(bairro);
  const m = bairro.match(/^([^(]+?)\s*\((.*)\)\s*$/);
  if (!m) return { bairro, endereco };
  return { bairro: m[1].trim(), endereco: endereco ?? (inferido || /^(Ilha Pura|Recanto)/i.test(m[2]) ? undefined : m[2]), inferido };
}

// Barra e Recreio (rascunho de tabelas)
const br = ler('barra-recreio-rascunho.json');
for (const e of br.empreendimentos) {
  const grupo = grupoBR(e.bairro);
  const sep = separaBairro(e.bairro, e.endereco);
  const avisosBairro = sep.inferido ? ['Bairro inferido pelo nome do masterplan; confirmar'] : [];
  itens.push({
    slug: e.id,
    fm: {
      nome: e.nome, construtora: e.construtora ?? undefined, grupo, bairro: sep.bairro, endereco: sep.endereco,
      tipologias: e.tipologias.map((t) => ({
        nome: t.tipologia, quartos: String(t.quartos).toLowerCase(), area_m2: num(t.area_m2),
        a_partir_de: num(t.a_partir_de_brl), brl_por_m2: num(t.brl_por_m2),
        finalidade: t.finalidade ?? finalidadeDe(String(t.quartos).toLowerCase()),
        fase: t.fase ?? undefined, entrega: t.entrega ?? undefined,
      })),
      entrega: e.entrega ?? undefined, fases: e.fases ?? [], fonte: e.fonte_drive, atualizado_em: e.tabela_validade,
      avisos: [...avisosBairro, ...(e.avisos ?? [])],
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

const corpoPadrao = '\n<!-- Bizu do corretor: para quem serve, pontos de atenção. Escrever em primeira pessoa. -->\n';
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
