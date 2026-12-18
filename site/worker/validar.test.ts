import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validarLead, telefoneBR, corpoCRM, origemSegura, validarClique } from './validar.ts';

const base = { nome: 'Maria Souza', telefone: '(21) 98888-7777', interesse: 'Investir', consentimento: 'on', pagina: '/lancamentos/arte-wood' };

test('lead válido normaliza o telefone', () => {
  const r = validarLead(base);
  assert.ok(r.ok);
  if (r.ok) assert.equal(r.lead.telefone, '21988887777');
});
test('aceita +55 e rejeita número curto', () => {
  assert.equal(telefoneBR('+55 21 98888-7777'), '21988887777');
  assert.equal(telefoneBR('9888-7777'), null);
});
test('honeypot preenchido é rejeitado', () => {
  const r = validarLead({ ...base, site: 'http://spam' });
  assert.deepEqual(r, { ok: false, motivo: 'honeypot' });
});
test('sem consentimento não passa', () => {
  const r = validarLead({ ...base, consentimento: '' });
  assert.deepEqual(r, { ok: false, motivo: 'consentimento' });
});
test('interesse fora da lista e página externa são rejeitados', () => {
  assert.equal(validarLead({ ...base, interesse: 'qualquer' }).ok, false);
  assert.equal(validarLead({ ...base, pagina: 'http://x.com' }).ok, false);
});
test('corpo do CRM segue o contrato e inclui a página', () => {
  const r = validarLead(base);
  assert.ok(r.ok);
  if (r.ok) {
    const c = corpoCRM(r.lead, '2026-12-11T00:00:00.000Z', { utm_campaign: 'barra-studios', gclid: 'Cj0' });
    assert.equal(c.utm_campaign, 'barra-studios'); assert.equal(c.gclid, 'Cj0'); assert.equal(c.pagina, '/lancamentos/arte-wood');
    assert.equal('campanha' in c, false); // sem campanha fixa: o CRM usa a UTM ou o nome do endereço
    assert.match(c.interesse, /Investir — Página: \/lancamentos\/arte-wood/);
    assert.match(c.consentimento, /2026-12-11/);
  }
});

test('origem: só campos conhecidos; referência precisa ser domínio e entrada precisa ser caminho', () => {
  const o = origemSegura({ utm_source: 'google', utm_medium: 'cpc', nome: 'Maria', referencia: 'http://x.com/a b', entrada: 'https://x', gclid: '<script>', fbclid: 'IwAR' });
  assert.deepEqual(o, { utm_source: 'google', utm_medium: 'cpc', fbclid: 'IwAR' });
});
test('clique do WhatsApp: ref de 5 caracteres; nome e telefone são descartados', () => {
  const r = validarClique({ ref: 'K7Q2P', pagina: '/lancamentos/pura', utm_campaign: 'x', nome: 'Maria', telefone: '21999990000' });
  assert.ok(r.ok);
  if (r.ok) assert.deepEqual(r.clique, { ref: 'K7Q2P', pagina: '/lancamentos/pura', utm_campaign: 'x' });
  assert.equal(validarClique({ ref: 'O0I1X' }).ok, false);
  assert.equal(validarClique({ ref: 'K7Q2P', pagina: 'http://x' }).ok, false);
});
