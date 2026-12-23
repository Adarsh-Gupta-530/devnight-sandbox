const test = require('node:test');
const assert = require('node:assert');
const { isValidEmail } = require('./validate.js');

test('isValidEmail valid cases', () => {
  assert.strictEqual(isValidEmail('a@b.com'), true);
});

test('isValidEmail invalid cases', () => {
  assert.strictEqual(isValidEmail('a@'), false);
  assert.strictEqual(isValidEmail('@b.com'), false);
  assert.strictEqual(isValidEmail('a b@c.com'), false);
  assert.strictEqual(isValidEmail(''), false);
});
