import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import { startBudgetFixture } from './fixtures/budget.js';

test('I18 genera y consulta folios consecutivos del RPX-1 al RPX-70', async t => {
  const fixture = await startBudgetFixture();
  t.after(() => fixture.close());
  const { call, post, rec, tech, users } = fixture;

  for (let number = 1; number <= 70; number++) {
    const { order } = await post('/orders', rec, {
      clientName: `Cliente sintético ${number}`, phone: '5550100000', deviceType: 'Portátil',
      brand: 'Ejemplo', model: 'Modelo demo', serialNumber: `FOLIO-${number}`,
      reportedFault: 'El equipo no enciende', physicalCondition: 'Carcasa con marcas de uso',
      accessories: [], accessoriesConfirmed: true, physicalCheckConfirmed: true,
    }, { 'Idempotency-Key': randomUUID() });
    assert.equal(order.folio, `RPX-${number}`);
  }

  for (const [input, folio] of [
    ['RPX-1', 'RPX-1'], ['RPX-10', 'RPX-10'], ['RPX-70', 'RPX-70'], ['RPX-000000000070', 'RPX-70'],
  ]) {
    const result = await call(`/orders/${input}`, rec);
    assert.equal(result.status, 200);
    assert.equal(result.body.order.folio, folio);
  }

  const legacyPath = '/orders/RPX-000000000070';
  assert.equal((await call(legacyPath, tech)).status, 404);
  await post(`${legacyPath}/assignments`, rec, {
    technicianId: users.tecnico.id, expectedVersion: 1, note: 'Asignación desde el comprobante anterior',
  });
  const assigned = await call(legacyPath, tech);
  assert.equal(assigned.status, 200);
  assert.equal(assigned.body.order.folio, 'RPX-70');

  for (const badFolio of ['RPX-0', 'RPX-000000000000', 'RPX-01', 'RPX-1000000000000']) {
    assert.equal((await call(`/orders/${badFolio}`, rec)).status, 404);
  }
});
