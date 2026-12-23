const test = require('node:test');
const assert = require('node:assert');
const { groupBy } = require('./arrays.js');

test('groupBy standard usage', () => {
  const items = [
    { t: 'a', n: 1 },
    { t: 'b', n: 2 },
    { t: 'a', n: 3 }
  ];
  const grouped = groupBy(items, 't');
  assert.deepStrictEqual(grouped, {
    a: [
      { t: 'a', n: 1 },
      { t: 'a', n: 3 }
    ],
    b: [
      { t: 'b', n: 2 }
    ]
  });
});

test('groupBy empty array', () => {
  const grouped = groupBy([], 't');
  assert.deepStrictEqual(grouped, {});
});
