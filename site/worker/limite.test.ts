import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dentroDoLimite } from './limite.ts';

const fake = (permitidos: number) => {
  const usados = new Map<string, number>();
  return { limit: async ({ key }: { key: string }) => { const n = (usados.get(key) ?? 0) + 1; usados.set(key, n); return { success: n <= permitidos }; } };
};

test('bloqueia a 6ª tentativa do mesmo IP e não afeta outro IP', async () => {
  const l = fake(5);
  const r = [];
  for (let i = 0; i < 6; i++) r.push(await dentroDoLimite(l, '1.1.1.1'));
  assert.deepEqual(r, [true, true, true, true, true, false]);
  assert.equal(await dentroDoLimite(l, '2.2.2.2'), true);
});
test('sem binding (dev) ou com erro do serviço, deixa passar', async () => {
  assert.equal(await dentroDoLimite(undefined, '1.1.1.1'), true);
  assert.equal(await dentroDoLimite({ limit: async () => { throw new Error('x'); } }, '1.1.1.1'), true);
});
