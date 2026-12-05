const test = require('node:test');
const assert = require('node:assert/strict');
const orders = require('../lib/orders');
const dates = require('../lib/dates');
const ledger = require('../lib/ledger');

const db = () => ({
  orders: [
    { id: 1001, date: '28/12/2021' },
    { id: 1004, date: '30/01/2022' },
    { id: 1008, date: '15/03/2022' },
    { id: 1009, date: '15/03/2022' }
  ],
  customers: [{ id: 1, name: 'Meera Joshi', openingBalance: 450, totalBilled: 1982.01, totalSettled: 1200 }],
  nextSettlementId: 505
});
const ids = (filters) => orders.list(db(), filters).map((o) => o.id);

test('orders are listed newest first by calendar date, then by id', () => {
  assert.deepEqual(ids(), [1009, 1008, 1004, 1001]);
});

test('date picker filters are inclusive and work across months and years', () => {
  assert.deepEqual(ids({ from: '2022-01-30' }), [1009, 1008, 1004]);
  assert.deepEqual(ids({ to: '2022-01-30' }), [1004, 1001]);
  assert.deepEqual(ids({ from: '2022-01-01', to: '2022-01-31' }), [1004]);
});

test('an unrecognised date filter is ignored', () => {
  assert.deepEqual(ids({ from: 'junk', to: 'junk' }), [1009, 1008, 1004, 1001]);
});

test('date keys are sortable and the fiscal year starts in April', () => {
  assert.equal(dates.normalizeDateKey('5/1/2022'), '2022-01-05');
  assert.equal(dates.normalizeDateKey('2022-01-05'), '2022-01-05');
  assert.equal(dates.getFiscalYear('31/03/2022'), 'FY21-22');
  assert.equal(dates.getFiscalYear('01/04/2022'), 'FY22-23');
});

for (const amount of [500, '500']) {
  test(`a settlement sent as a ${typeof amount} is added as money`, () => {
    const data = db();
    const result = ledger.recordSettlement(data, 1, amount);
    assert.equal(result.customer.totalSettled, 1700);
    assert.equal(result.customer.balance, 732.01);
    assert.equal(result.settlement.amount, 500);
  });
}

test('invalid settlement amounts are rejected and change nothing', () => {
  for (const amount of [0, -5, '0', '-5', '', '  ', 'abc', '12abc', 0.001, Infinity, 'Infinity', null, undefined, true, [500]]) {
    const data = db();
    const before = structuredClone(data);
    assert.equal(ledger.recordSettlement(data, 1, amount).ok, false, `accepted ${String(amount)}`);
    assert.deepEqual(data, before);
  }
});
