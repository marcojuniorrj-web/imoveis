// Gera o panorama de investimento em PDF a partir de dados/empreendimentos.json
// Uso: node gerador/build.js   (saída: saida/panorama-studios-rio.pdf)
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const dados = JSON.parse(fs.readFileSync(path.join(ROOT, 'dados/empreendimentos.json'), 'utf8'));

// ---------- configuração editável ----------
const CFG = {
  cliente: 'Gonçalves',
  data: 'Dezembro de 2026',
  autor: 'Marco Junior',
  cargo: 'Especialista em Imóveis no Rio de Janeiro',
  contato: 'Tel. (21) 99533-7162 · CRECI 45.374/RJ',
};

// Premissas da estimativa de rentabilidade (ajustáveis)
const P = {
  diariaPorM2: { Flamengo: 12.8, Copacabana: 14.3, Ipanema: 16.2, default: 13.5 }, // R$ por m² por diária
  ocupacao: 0.75,
  custosVariaveis: 0.33,   // operadora (~15%) + OTA/limpeza/outros (~18%) sobre receita bruta
  condominioM2: 22,        // R$/m²/mês
  iptuM2: 4,               // R$/m²/mês
};

const fmtBRL = v => 'R$ ' + Math.round(v).toLocaleString('pt-BR');
const fmtNum = (v, d = 2) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });

function estimar(e) {
  const b = e.bairro && P.diariaPorM2[e.bairro] ? e.bairro : 'default';
  const diaria = P.diariaPorM2[b] * e.area_m2;
  const bruta = diaria * 30 * P.ocupacao;
  const liquida = bruta * (1 - P.custosVariaveis) - (P.condominioM2 + P.iptuM2) * e.area_m2;
  return { diaria, bruta, liquida, yield: (liquida * 12) / e.studio_a_partir_de_brl };
}

const lista = dados.empreendimentos.map(e => ({ ...e, est: estimar(e) }));
const bairroTxt = e => e.bairro || 'Bairro a confirmar';

// ---------- assets ----------
const b64 = f => 'data:image/' + (f.endsWith('png') ? 'png' : 'jpeg') + ';base64,' + fs.readFileSync(f).toString('base64');
const logo = b64(path.join(ROOT, 'marca/logo-marco-junior.png'));
const foto = (id, suf = '') => {
  const f = path.join(ROOT, 'imagens', id + suf + '.jpg');
  return fs.existsSync(f) ? b64(f) : null;
};

const css = `
@page { size: 297mm 210mm; margin: 0 }
:root { --navy:#022B3A; --gold:#BFA58A; --white:#fff; --ink:#1b2a33; --mist:#f4f0ea; --line:#e3dacd }
* { box-sizing: border-box; margin:0; padding:0 }
body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: var(--ink); -webkit-print-color-adjust: exact; print-color-adjust: exact }
.page { width:297mm; height:210mm; position:relative; overflow:hidden; page-break-after:always; background:#fff }
.serif { font-family: Georgia, 'DejaVu Serif', 'Times New Roman', serif }
.footer { position:absolute; left:0; right:0; bottom:0; height:12mm; background:var(--navy); color:var(--gold); display:flex; align-items:center; justify-content:space-between; padding:0 14mm; font-size:8pt; letter-spacing:.08em; text-transform:uppercase }
.flink { color:inherit; text-decoration:none }
.footer img { height:8mm; border-radius:50% }
.head { padding:12mm 14mm 0 }
.kicker { color:var(--gold); font-size:9pt; letter-spacing:.2em; text-transform:uppercase; font-weight:700 }
h1.t { font-family:Georgia,'DejaVu Serif',serif; color:var(--navy); font-size:25pt; margin-top:2mm; font-weight:400 }
.rule { width:22mm; height:1.2mm; background:var(--gold); margin:3mm 0 }

/* capa */
.cover { background:var(--navy); color:#fff; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center }
.cover img.logo { width:64mm; height:64mm; border-radius:50%; box-shadow:0 0 0 1.2mm var(--gold) }
.cover h1 { font-family:Georgia,'DejaVu Serif',serif; font-weight:400; font-size:34pt; margin-top:10mm; letter-spacing:.02em }
.cover .sub { color:var(--gold); letter-spacing:.3em; text-transform:uppercase; font-size:10pt; margin-top:4mm }
.cover .for { margin-top:14mm; font-size:11pt; color:#cfd8dc }
.cover .for b { color:#fff; font-size:15pt; display:block; margin-top:2mm; font-family:Georgia,serif; font-weight:400 }
.cover .by { position:absolute; bottom:12mm; font-size:9pt; color:var(--gold); letter-spacing:.1em }

/* tabela */
table.cmp { width:100%; border-collapse:collapse; font-size:8.6pt; margin-top:4mm }
table.cmp th { background:var(--navy); color:var(--gold); text-align:left; padding:2mm 2.4mm; font-size:7.6pt; letter-spacing:.08em; text-transform:uppercase }
table.cmp td { padding:1.75mm 2.4mm; border-bottom:1px solid var(--line) }
table.cmp tr:nth-child(even) td { background:var(--mist) }
table.cmp td.n, table.cmp th.n { text-align:right }
.y { font-weight:700; color:var(--navy) }

/* gráficos */
.bars { display:grid; grid-template-columns: 1fr 1fr; gap:10mm; padding:4mm 14mm 0 }
.bars h3 { font-family:Georgia,serif; font-weight:400; color:var(--navy); font-size:13pt; margin-bottom:2mm }
.brow { display:grid; grid-template-columns: 44mm 1fr 18mm; align-items:center; gap:2mm; margin:1.45mm 0; font-size:8pt }
.brow .lab { text-align:right; color:#44545d }
.brow .bar { height:4.2mm; background:var(--mist); border-radius:1mm; overflow:hidden }
.brow .bar i { display:block; height:100%; background:var(--navy) }
.brow .bar i.g { background:var(--gold) }
.brow .v { font-weight:700; color:var(--navy) }

/* página de empreendimento */
.dev { display:grid; grid-template-columns: 112mm 1fr; height:198mm }
.dev .ph { position:relative; background:var(--navy); overflow:hidden; display:flex; flex-direction:column }
.dev .ph .m { position:relative; flex:1; min-height:0; overflow:hidden }
.dev .ph .s { height:64mm; border-top:1.2mm solid var(--gold); overflow:hidden; position:relative }
.dev .ph .s img { width:100%; height:100%; object-fit:cover; display:block }
.dev .ph img.f { width:100%; height:100%; object-fit:cover; display:block }
.dev .ph .ph-empty { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; color:var(--gold); text-align:center; background:linear-gradient(160deg,#033b50,#022B3A) }
.dev .ph .ph-empty img { width:34mm; border-radius:50%; opacity:.9; margin-bottom:6mm }
.dev .ph .ph-empty span { font-family:Georgia,serif; font-size:14pt; letter-spacing:.05em }
.dev .ph .num { position:absolute; top:8mm; left:8mm; background:var(--gold); color:var(--navy); font-weight:700; font-family:Georgia,serif; width:11mm; height:11mm; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:12pt }
.dev .info { padding:12mm 14mm 0 12mm }
.dev h2 { font-family:Georgia,'DejaVu Serif',serif; font-weight:400; color:var(--navy); font-size:21pt; line-height:1.15; margin-top:1.5mm }
.dev .addr { color:#5a6a73; font-size:9.5pt; margin-top:1.5mm }
.kpis { display:grid; grid-template-columns: 1fr 1fr; gap:3mm; margin-top:6mm }
.kpi { background:var(--mist); border-left:1.2mm solid var(--gold); padding:2.6mm 3.4mm }
.kpi small { display:block; font-size:7pt; letter-spacing:.12em; text-transform:uppercase; color:#6b7a82 }
.kpi b { display:block; font-family:Georgia,serif; font-size:15pt; color:var(--navy); font-weight:400; margin-top:.6mm }
.dev h4 { font-size:8pt; letter-spacing:.16em; text-transform:uppercase; color:var(--gold); margin:6mm 0 1.6mm }
.dev p { font-size:9.3pt; line-height:1.5; color:#33444d }
.est { margin-top:5mm; background:var(--navy); color:#fff; padding:4mm 5mm }
.est .big { font-family:Georgia,serif; font-size:21pt; color:var(--gold) }
.est .lbl { font-size:7.6pt; letter-spacing:.12em; text-transform:uppercase; color:#aebcc3 }
.est .row { display:flex; gap:7mm; align-items:flex-end; margin-top:1mm }
.est .row div+div { border-left:1px solid #1d5166; padding-left:7mm }
.est .val { font-size:11pt }
.est .sm { font-size:7.5pt; color:#aebcc3; margin-top:2.4mm; line-height:1.4 }


/* índice */
.idx { display:grid; grid-template-columns:1.25fr 1fr; gap:12mm; padding:2mm 14mm 0 }
.idx h3 { font-family:Georgia,serif; font-weight:400; color:var(--navy); font-size:13pt; margin:1mm 0 1.5mm }
.idx h3 small { font-family:Helvetica,Arial,sans-serif; font-size:7.6pt; color:#6b7a82 }
a.ilink { color:inherit; text-decoration:none; display:block }
.irow { display:grid; grid-template-columns:7mm 1fr 9mm; align-items:center; gap:2mm; padding:1.15mm 2mm; border-bottom:1px solid var(--line); font-size:8.6pt }
a.ilink:nth-child(even) .irow { background:var(--mist) }
.irow .n { color:var(--gold); font-weight:700; font-family:Georgia,serif }
.irow .nm b { display:block; color:var(--navy); font-size:8.6pt }
.irow .nm small { color:#6b7a82; font-size:7pt }
.irow .pr, .irow .rt { text-align:right; color:var(--navy) }
.irow .rt { font-weight:700 }
.irow .pgn { text-align:center; background:var(--navy); color:var(--gold); border-radius:1mm; font-weight:700; padding:1mm 0 }
.irow.s { grid-template-columns:1fr 9mm; padding:2.4mm 2mm }
.idx .sub { margin:2.6mm 0 .8mm; color:var(--gold); font-size:8pt; letter-spacing:.2em; text-transform:uppercase; font-weight:700; border-bottom:.3mm solid var(--gold); padding-bottom:.8mm }
.idx .sub:first-of-type { margin-top:0 }
.how { margin-top:6mm; padding:4mm 5mm; background:var(--mist); border-left:1.2mm solid var(--gold) }
.how h3 { margin-top:0 }
.how ul { padding-left:4.5mm }
.how li { font-size:8.6pt; line-height:1.5; color:#33444d; margin:1.4mm 0 }

/* destaques */
.dwrap { padding:2mm 14mm 0 }
.dintro { font-size:10pt; color:#44545d; line-height:1.5; max-width:210mm }
.dgrid { display:grid; grid-template-columns:1fr 1fr; gap:5mm; margin-top:4mm }
.dcard { background:var(--navy); color:#fff; padding:5mm 6mm; min-height:56mm; border-top:1.2mm solid var(--gold) }
.dcard .k { color:var(--gold); font-size:8pt; letter-spacing:.16em; text-transform:uppercase; font-weight:700 }
.dcard h3 { font-family:Georgia,serif; font-weight:400; font-size:14pt; margin-top:2mm; line-height:1.2 }
.dcard .where { color:#aebcc3; font-size:8.4pt; margin-top:1mm }
.dcard .big { font-family:Georgia,serif; font-size:21pt; color:var(--gold); margin-top:3mm }
.dcard .mini { display:flex; flex-wrap:wrap; gap:1mm 5mm; font-size:8.2pt; color:#cfd8dc; margin-top:2.4mm }
.dcard .mini b { color:#fff }
.dcard .go { margin-top:2.6mm; font-size:8pt; color:var(--gold); letter-spacing:.06em }

/* texto */
.cols { display:grid; grid-template-columns:1fr 1fr; gap:12mm; padding:4mm 14mm }
.cols h3 { font-family:Georgia,serif; font-weight:400; color:var(--navy); font-size:13pt; margin:4mm 0 2mm }
.cols p, .cols li { font-size:9.2pt; line-height:1.5; color:#33444d }
.cols ul { padding-left:4.5mm }
.cols li { margin:1.2mm 0 }
table.prem { width:100%; border-collapse:collapse; font-size:9pt; margin-top:2mm }
table.prem td { padding:1.7mm 2mm; border-bottom:1px solid var(--line) }
table.prem td:last-child { text-align:right; font-weight:700; color:var(--navy) }
.disc { margin:3mm 14mm 0; padding:4mm 5mm; background:var(--mist); border-left:1.2mm solid var(--gold); font-size:8.2pt; line-height:1.5; color:#4a5a63 }
`;

// ---------- páginas ----------
const footer = (n) => `<div class="footer"><span>${CFG.autor} · ${CFG.contato}</span><a href="#indice" class="flink">Panorama de Investimento · Studios Rio de Janeiro · Índice ↑</a><span>${n}</span></div>`;
let pageNo = 0;
const pg = (inner, cls = '', id = '') => { pageNo++; return `<section class="page ${cls}"${id ? ` id="${id}"` : ''}>${inner}${cls === 'cover' ? '' : footer(pageNo)}</section>`; };

const capa = pg(`
  <img class="logo" src="${logo}">
  <h1>Panorama de Investimento</h1>
  <div class="sub">Studios no Rio de Janeiro</div>
  <div class="for">Preparado para<b>${CFG.cliente}</b></div>
  <div class="by">${CFG.autor.toUpperCase()} · ${CFG.cargo}<br><br>${CFG.contato} · ${CFG.data}</div>
`, 'cover');

const ordenados = [...lista].sort((a, b) => a.brl_por_m2 - b.brl_por_m2);

// ---------- numeração das seções (ordem fixa do documento) ----------
const bairrosOrd = [...new Set(ordenados.map(bairroTxt))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
const ordem = bairrosOrd.flatMap(b => ordenados.filter(e => bairroTxt(e) === b)); // ordem da apresentação
const N = ordem.length;
const pgDev = i => 3 + i;
const pgTabela = 3 + N, pgGraf = 4 + N, pgDest = 5 + N, pgMeto = 6 + N;
const link = (id, inner) => `<a class="ilink" href="#${id}">${inner}</a>`;

const indice = pg(`
  <div class="head"><div class="kicker">Navegação</div><h1 class="t">Índice</h1><div class="rule"></div></div>
  <div class="idx">
    <div>
      <h3>Empreendimentos <small>(por bairro, e dentro dele do menor para o maior R$/m²)</small></h3>
      ${bairrosOrd.map(b => `<div class="sub">${b}</div>` + ordem.map((e, i) => [e, i]).filter(([e]) => bairroTxt(e) === b).map(([e, i]) => link('dev-' + e.id, `<div class="irow"><span class="n">${i + 1}</span><span class="nm"><b>${e.nome}</b></span><span class="pgn">${pgDev(i)}</span></div>`)).join('')).join('')}
    </div>
    <div>
      <h3>Análise e conclusões</h3>
      ${[['tabela', 'Comparativo dos 15 empreendimentos', pgTabela], ['graficos', 'Preço × retorno', pgGraf], ['destaques', 'Meus destaques', pgDest], ['metodologia', 'Como estimamos a rentabilidade', pgMeto]].map(([id, t, n]) => link(id, `<div class="irow s"><span class="nm"><b>${t}</b></span><span class="pgn">${n}</span></div>`)).join('')}
      <div class="how">
        <h3>Como ler este material</h3>
        <ul>
          <li>Cada página apresenta um empreendimento: <b>valor a partir de</b>, metragem de referência, <b>R$/m²</b>, entrega prevista e uma <b>estimativa</b> de renda com locação por temporada.</li>
          <li>Os empreendimentos estão organizados <b>por bairro</b>, em ordem alfabética, e, dentro de cada bairro, do <b>menor para o maior R$/m²</b>.</li>
          <li>As linhas do índice são links: clique para ir à página. O rodapé de cada página volta ao índice.</li>
        </ul>
      </div>
    </div>
  </div>`, '', 'indice');

const devPages = ordem.map((e, i) => {
  const f = foto(e.id);
  const f2 = foto(e.id, '-2');
  const est = e.est;
  const nota = (e.observacoes || '').trim();
  const aval = e.id === 'moldo-santa-clara'
    ? `A operadora do empreendimento divulga estudo próprio de 10,34% a.a. líquido (diária R$ 700, ocupação 80%).`
    : '';
  return pg(`
  <div class="dev">
    <div class="ph"><div class="m">${f ? `<img class="f" src="${f}">` : `<div class="ph-empty"><img src="${logo}"><span>${bairroTxt(e)}</span></div>`}<div class="num">${i + 1}</div></div>${f2 ? `<div class="s"><img src="${f2}"></div>` : ''}</div>
    <div class="info">
      <div class="kicker">${e.marca} · ${bairroTxt(e)}</div>
      <h2>${e.nome}</h2>
      <div class="addr">Entrega prevista: <b>${e.entrega_prevista}</b></div>
      <div class="kpis">
        <div class="kpi"><small>A partir de</small><b>${fmtBRL(e.studio_a_partir_de_brl)}</b></div>
        <div class="kpi"><small>Metragem de referência</small><b>${fmtNum(e.area_m2)} m²</b></div>
        <div class="kpi"><small>Valor por m²</small><b>${fmtBRL(e.brl_por_m2)}</b></div>
        <div class="kpi"><small>Entrega</small><b>${e.entrega_prevista}</b></div>
      </div>
      <h4>Observações da tabela</h4>
      <p>${nota || 'Consulte a tabela completa para tipologias e condições de pagamento.'}</p>
      <div class="est">
        <div class="lbl">Potencial de locação por temporada (estimativa)</div>
        <div class="row">
          <div><div class="big">${fmtNum(est.yield * 100, 1)}% a.a.</div><div class="lbl">rent. líquida</div></div>
          <div><div class="val">${fmtBRL(est.liquida)}</div><div class="lbl">renda líquida/mês</div></div>
          <div><div class="val">${fmtBRL(est.diaria)}</div><div class="lbl">diária estimada</div></div>
        </div>
        <div class="sm">Ocupação ${Math.round(P.ocupacao * 100)}%, custos de operação ${Math.round(P.custosVariaveis * 100)}% da receita, condomínio e IPTU incluídos. ${aval} Estimativa, não garantia.</div>
      </div>
    </div>
  </div>`, '', 'dev-' + e.id);
});

const tabela = pg(`
  <div class="head"><div class="kicker">Visão geral</div><h1 class="t">Comparativo dos 15 empreendimentos</h1><div class="rule"></div></div>
  <div style="padding:0 14mm">
  <table class="cmp"><thead><tr><th>#</th><th>Empreendimento</th><th>Bairro</th><th>Entrega</th><th class="n">m² (ref.)</th><th class="n">A partir de</th><th class="n">R$/m²</th><th class="n">Rent. líq. est.*</th></tr></thead><tbody>
  ${ordenados.map(e => `<tr><td>${ordem.indexOf(e) + 1}</td><td><b>${e.nome}</b></td><td>${bairroTxt(e)}</td><td>${e.entrega_prevista}</td><td class="n">${fmtNum(e.area_m2)}</td><td class="n">${fmtBRL(e.studio_a_partir_de_brl)}</td><td class="n">${fmtBRL(e.brl_por_m2)}</td><td class="n y">${fmtNum(e.est.yield * 100, 1)}% a.a.</td></tr>`).join('')}
  </tbody></table>
  <p style="font-size:7.6pt;color:#6b7a82;margin-top:3mm;line-height:1.45">Ordenado do menor para o maior R$/m²; o # é o número do empreendimento na apresentação. Valores de tabela de dez/2026, sujeitos a alteração sem aviso. m² (ref.) é a metragem da unidade usada no cálculo do “a partir de”. *Estimativa com premissas descritas no final do documento; não é garantia de retorno.</p>
  </div>`, '', 'tabela');

const maxM2 = Math.max(...lista.map(e => e.brl_por_m2));
const maxY = Math.max(...lista.map(e => e.est.yield));
const porY = [...lista].sort((a, b) => b.est.yield - a.est.yield);
const graficos = pg(`
  <div class="head"><div class="kicker">Preço × retorno</div><h1 class="t">Onde está a melhor relação entre entrada e renda</h1><div class="rule"></div></div>
  <div class="bars">
    <div><h3>R$ por m² (menor = mais barato)</h3>
      ${ordenados.map(e => `<div class="brow"><div class="lab">${e.nome}</div><div class="bar"><i style="width:${e.brl_por_m2 / maxM2 * 100}%"></i></div><div class="v">${(e.brl_por_m2 / 1000).toFixed(1).replace('.', ',')} mil</div></div>`).join('')}
    </div>
    <div><h3>Rentabilidade líquida estimada (% a.a.)</h3>
      ${porY.map(e => `<div class="brow"><div class="lab">${e.nome}</div><div class="bar"><i class="g" style="width:${e.est.yield / maxY * 100}%"></i></div><div class="v">${fmtNum(e.est.yield * 100, 1)}%</div></div>`).join('')}
    </div>
  </div>`, '', 'graficos');


const mesNum = { Jan:1, Fev:2, Mar:3, Abr:4, Mai:5, Jun:6, Jul:7, Ago:8, Set:9, Out:10, Nov:11, Dez:12 };
const dataEntrega = s => { const m = s.match(/^(\w{3})\/(\d{4})$/); if (m) return +m[2] * 12 + mesNum[m[1]]; const d = s.match(/^\d{2}\/(\d{2})\/(\d{4})$/); return d ? +d[2] * 12 + +d[1] : 9e9; };
const idxDe = e => ordenados.indexOf(e);
const dMaxY = [...lista].sort((a, b) => b.est.yield - a.est.yield)[0];
const dMenorTicket = [...lista].sort((a, b) => a.studio_a_partir_de_brl - b.studio_a_partir_de_brl)[0];
const dMenorM2 = ordenados[0];
const dEntrega = [...lista].sort((a, b) => dataEntrega(a.entrega_prevista) - dataEntrega(b.entrega_prevista) || a.brl_por_m2 - b.brl_por_m2)[0];
const cartao = (rotulo, e, destaque) => link('dev-' + e.id, `<div class="dcard"><div class="k">${rotulo}</div><h3>${e.nome}</h3><div class="where">${bairroTxt(e)} · entrega ${e.entrega_prevista}</div><div class="big">${destaque}</div><div class="mini"><span>A partir de <b>${fmtBRL(e.studio_a_partir_de_brl)}</b></span><span>${fmtNum(e.area_m2)} m² · <b>${fmtBRL(e.brl_por_m2)}</b>/m²</span><span>Rent. est. <b>${fmtNum(e.est.yield * 100, 1)}%</b> a.a.</span></div><div class="go">Ver página ${pgDev(ordem.findIndex(o => o.id === e.id))} →</div></div>`);
const destaques = pg(`
  <div class="head"><div class="kicker">Conclusões</div><h1 class="t">Meus destaques</h1><div class="rule"></div></div>
  <div class="dwrap">
    <p class="dintro">Quatro leituras objetivas dos dados deste panorama. Cada perfil de investidor valoriza uma delas: renda, entrada, preço por metro ou prazo.</p>
    <div class="dgrid">
      ${cartao('Maior rentabilidade estimada', dMaxY, fmtNum(dMaxY.est.yield * 100, 1) + '% a.a. líquido (est.)')}
      ${cartao('Menor valor de entrada', dMenorTicket, fmtBRL(dMenorTicket.studio_a_partir_de_brl))}
      ${cartao('Menor preço por m²', dMenorM2, fmtBRL(dMenorM2.brl_por_m2) + ' / m²')}
      ${cartao('Entrega mais próxima', dEntrega, dEntrega.entrega_prevista)}
    </div>
    <div class="disc" style="margin:5mm 0 0">Os destaques seguem apenas os números da tabela de dez/2026 e a estimativa de locação por temporada (premissas na metodologia). Não consideram localização fina, qualidade do projeto, operadora ou perfil de risco. Rentabilidade é estimativa, não garantia. Vamos conversar para encontrar a melhor combinação para o seu objetivo: ${CFG.autor} · ${CFG.contato}.</div>
  </div>`, '', 'destaques');

const premissas = pg(`
  <div class="head"><div class="kicker">Metodologia</div><h1 class="t">Como estimamos a rentabilidade</h1><div class="rule"></div></div>
  <div class="cols">
    <div>
      <h3>Premissas utilizadas (ajustáveis)</h3>
      <table class="prem">
        <tr><td>Diária — Flamengo</td><td>R$ ${fmtNum(P.diariaPorM2.Flamengo, 1)}/m²</td></tr>
        <tr><td>Diária — Copacabana</td><td>R$ ${fmtNum(P.diariaPorM2.Copacabana, 1)}/m²</td></tr>
        <tr><td>Diária — Ipanema</td><td>R$ ${fmtNum(P.diariaPorM2.Ipanema, 1)}/m²</td></tr>
        <tr><td>Ocupação média</td><td>${Math.round(P.ocupacao * 100)}%</td></tr>
        <tr><td>Operadora, OTAs, limpeza e outros</td><td>${Math.round(P.custosVariaveis * 100)}% da receita</td></tr>
        <tr><td>Condomínio</td><td>R$ ${P.condominioM2}/m²/mês</td></tr>
        <tr><td>IPTU</td><td>R$ ${P.iptuM2}/m²/mês</td></tr>
      </table>
      <p style="margin-top:3mm">As diárias por m² foram calibradas no estudo da operadora do MO.dO Santa Clara (diária R$ 700 para ~41 m², ocupação 80%, rentabilidade líquida de 10,34% a.a.), usado como referência. Para os demais, adotamos ocupação mais conservadora (75%) e diária proporcional à metragem e ao bairro.</p>
    </div>
    <div>
      <h3>Como ler os números</h3>
      <ul>
        <li><b>Renda líquida</b> = receita bruta de temporada menos custos de operação, condomínio e IPTU. Não considera imposto de renda, financiamento nem mobília.</li>
        <li><b>Rentabilidade</b> = renda líquida anual ÷ valor “a partir de”. Unidades maiores ou de andar alto podem ter retorno distinto.</li>
        <li><b>Prazos:</b> imóveis na planta só geram renda após a entrega; até lá o ganho é a valorização. Considere o fluxo de pagamento, corrigido por INCC até o habite-se.</li>
        <li><b>Regras locais:</b> a locação por temporada depende da convenção do condomínio e do modelo de operação (hotelaria/pool). Confirmar em cada empreendimento.</li>
      </ul>
      <h3>Por onde começar</h3>
      <p>Sugestão de leitura: <b>Copacabana e Flamengo</b> entregam, em geral, maior retorno percentual com ticket menor; <b>Ipanema</b> concentra os maiores valores de m² e a liquidez de revenda mais alta. Entregas mais próximas reduzem o tempo até a primeira renda. Posso detalhar o fluxo de pagamento e a simulação de cada opção.</p>
    </div>
  </div>
  <div class="disc"><b>Aviso importante:</b> as informações são baseadas em tabelas de vendas e materiais das incorporadoras (referência dez/2026), sujeitas a alteração sem aviso prévio, e podem conter valores promocionais. Imagens são ilustrações artísticas. As rentabilidades apresentadas são estimativas calculadas com as premissas acima e <b>não constituem promessa ou garantia de retorno</b>. Resultados reais dependem de ocupação, diárias, custos e regras do condomínio.</div>
`, '', 'metodologia');

const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>${css}</style></head><body>${capa}${indice}${devPages.join('')}${tabela}${graficos}${destaques}${premissas}</body></html>`;

(async () => {
  fs.mkdirSync(path.join(ROOT, 'saida'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'saida/panorama.html'), html);
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.setContent(html, { waitUntil: 'load' });
  await p.pdf({ path: path.join(ROOT, 'saida/panorama-studios-rio.pdf'), width: '297mm', height: '210mm', printBackground: true, preferCSSPageSize: true });
  await b.close();
  console.log('ok', lista.map(e => e.id + ':' + (e.est.yield * 100).toFixed(1)).join(' '));
})();
