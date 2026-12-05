const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

const mixedItems = [
  { name: 'Rice', price: 250, qty: 2, hsn: '1006', gstRate: 5 },
  { name: 'Ghee', price: 300, qty: 1, hsn: '0405', gstRate: 12 }
];

const cappedItems = [
  { name: 'Rice', price: 280, qty: 4, hsn: '1006', gstRate: 5 },
  { name: 'Ghee', price: 560, qty: 2, hsn: '0405', gstRate: 12 }
];

function checkFigures(order, expectedInvoice, expectedRows, expectedCheckout) {
  const { rows, ...figures } = invoice.computeInvoiceFigures(order);
  const { taxable, lines, ...checkout } = pricing.computeTotals(order.items, order.coupon);
  assert.deepEqual(figures, expectedInvoice);
  assert.deepEqual(rows.map(({ hsn, gstPercent, line, lineTax }) => [
    hsn, gstPercent, line, lineTax
  ]), expectedRows);
  assert.deepEqual(checkout, expectedCheckout);
}

test('CURRENT BEHAVIOUR: #1001 uses 5% and 12% GST without a coupon', () => {
  const expected = { subtotal: 800, discount: 0, tax: 61, cgst: 30.5, sgst: 30.5, total: 861 };
  checkFigures({ id: 1001, items: mixedItems }, expected, [
    ['1006', 5, 500, 25],
    ['0405', 12, 300, 36]
  ], expected);
});

test('CURRENT BEHAVIOUR: #1002 applies SAVE10 before GST', () => {
  const expected = { subtotal: 800, discount: 80, tax: 54.9, cgst: 27.45, sgst: 27.45, total: 774.9 };
  checkFigures({ id: 1002, items: mixedItems, coupon: 'SAVE10' }, expected, [
    ['1006', 5, 500, 22.5],
    ['0405', 12, 300, 32.4]
  ], expected);
});

test('CURRENT BEHAVIOUR: #1004 applies the SAVE10 cap on 2240 before GST', () => {
  const expected = { subtotal: 2240, discount: 150, tax: 177.65, cgst: 88.83, sgst: 88.82, total: 2267.65 };
  checkFigures({ id: 1004, items: cappedItems, coupon: 'SAVE10' }, expected, [
    ['1006', 5, 1120, 52.25],
    ['0405', 12, 1120, 125.4]
  ], expected);
});

test('CURRENT BEHAVIOUR: #1008 uses 18% GST on every line without a coupon', () => {
  const items = [
    { name: 'Tea', price: 200, qty: 2, hsn: '0902', gstRate: 18 },
    { name: 'Coffee', price: 350, qty: 1, hsn: '0901', gstRate: 18 }
  ];
  const expected = { subtotal: 750, discount: 0, tax: 135, cgst: 67.5, sgst: 67.5, total: 885 };
  checkFigures({ id: 1008, items }, expected, [
    ['0902', 18, 400, 72],
    ['0901', 18, 350, 63]
  ], expected);
});

test('invoice uses HSN GST after applying the capped checkout discount', () => {
  const order = {
    id: 1004,
    items: [{ name: 'Groundnut Oil', price: 1120, qty: 2, hsn: '1508' }],
    coupon: 'SAVE10'
  };
  const expected = {
    subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5
  };
  checkFigures(order, expected, [['1508', 5, 2240, 104.5]], expected);
});
