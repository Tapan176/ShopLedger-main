const test = require('node:test');
const assert = require('node:assert/strict');
const inventory = require('../lib/inventory');
const orders = require('../lib/orders');

const products = () => [
  { id: 6, name: 'Ghee', stock: 1, reserved: 0 },
  { id: 11, name: 'Chilli', stock: 4, reserved: 3 }
];
// Line items carry `id`, as routes/orders.js stores them
const line = (id, qty) => ({ id, qty });
const levels = (list) => list.map((p) => [p.stock, p.reserved]);

test('exactly the sellable quantity can be bought, never more', () => {
  for (const id of [6, 11]) {
    assert.equal(inventory.check(products(), [line(id, 1)]).ok, true);
    assert.equal(inventory.check(products(), [line(id, 2)]).ok, false);
  }
});

test('lines for the same product are checked against their combined quantity', () => {
  assert.equal(inventory.check(products(), [line(6, 1), line(6, 1)]).ok, false);
  assert.equal(inventory.check(products(), [line(6, 1), line('6', 1)]).ok, false);
  assert.equal(inventory.check(products(), [line(6, 1), line(11, 1)]).ok, true);
});

test('nothing can be bought when every unit is sold or held', () => {
  const held = [{ id: 1, name: 'Held', stock: 3, reserved: 3 }];
  assert.equal(inventory.check(held, [line(1, 1)]).ok, false);
});

test('cancelling returns the items to stock exactly once and keeps quote holds', () => {
  const items = [line(6, 1), line(11, 1)];
  const db = { products: products(), customers: [], orders: [{ id: 1, status: 'pending', items }] };
  inventory.reserve(db.products, items);
  assert.deepEqual(levels(db.products), [[0, 0], [3, 3]]);

  assert.equal(orders.cancel(db, 1).ok, true);
  assert.deepEqual(levels(db.products), [[1, 0], [4, 3]]);

  assert.equal(orders.cancel(db, 1).ok, false);
  assert.deepEqual(levels(db.products), [[1, 0], [4, 3]]);
});
