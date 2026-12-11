import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validarLead, telefoneBR, corpoCRM } from './validar.ts';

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
    const c = corpoCRM(r.lead, '2026-12-11T00:00:00.000Z');
    assert.equal(c.campanha, 'site');
    assert.match(c.interesse, /Investir — Página: \/lancamentos\/arte-wood/);
    assert.match(c.consentimento, /2026-12-11/);
  }
});
