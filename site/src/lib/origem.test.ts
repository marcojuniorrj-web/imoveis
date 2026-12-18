import { test } from 'node:test';
import assert from 'node:assert/strict';
import { origemDaVisita, novoRef } from './origem.ts';

test('visita de anúncio guarda UTMs, gclid e a página de entrada', () => {
  const o = origemDaVisita('https://corretormarcojunior.com.br/lancamentos/pura?utm_source=google&utm_medium=cpc&utm_campaign=barra&gclid=Cj0&x=1', '', 'corretormarcojunior.com.br');
  assert.deepEqual(o, { utm_source: 'google', utm_medium: 'cpc', utm_campaign: 'barra', gclid: 'Cj0', entrada: '/lancamentos/pura' });
});
test('visita vinda de outro site guarda só o domínio; do próprio site (com ou sem www) e direta não contam', () => {
  assert.deepEqual(origemDaVisita('https://corretormarcojunior.com.br/', 'https://www.google.com.br/search?q=studio', 'corretormarcojunior.com.br'),
    { referencia: 'www.google.com.br', entrada: '/' });
  assert.equal(origemDaVisita('https://corretormarcojunior.com.br/sobre', 'https://www.corretormarcojunior.com.br/', 'corretormarcojunior.com.br'), null);
  assert.equal(origemDaVisita('https://corretormarcojunior.com.br/', '', 'corretormarcojunior.com.br'), null);
});
test('código ref. tem 5 caracteres sem 0, O, 1 e I', () => {
  for (let i = 0; i < 200; i++) assert.match(novoRef(), /^[A-HJ-NP-Z2-9]{5}$/);
});
