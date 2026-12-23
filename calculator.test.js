const assert = require("node:assert/strict");
const test = require("node:test");
const { add, subtract, multiply } = require("./calculator");

test("add returns the sum", () => {
    assert.equal(add(2, 3), 5);
});

test("subtract returns the difference", () => {
    assert.equal(subtract(5, 3), 2);
});

test("multiply returns the product for 4 and 3", () => {
    assert.equal(multiply(4, 3), 12);
});

test("multiply returns 0 for 5 and 0", () => {
    assert.equal(multiply(5, 0), 0);
});
