const assert = require("node:assert/strict");
const test = require("node:test");
const { add, subtract, multiply, divide } = require("./calculator");

test("add returns the sum with negative and zero values", () => {
    assert.equal(add(-2, 3), 1);
    assert.equal(add(0, 0), 0);
    assert.equal(add(-5, -5), -10);
});

test("subtract returns the difference with negative and zero values", () => {
    assert.equal(subtract(-5, -3), -2);
    assert.equal(subtract(3, 3), 0);
    assert.equal(subtract(0, 5), -5);
});

test("multiply handles negative numbers and larger numbers", () => {
    assert.equal(multiply(-4, 3), -12);
    assert.equal(multiply(-4, -3), 12);
    assert.equal(multiply(0, 0), 0);
});

test("divide handles negative numbers and decimals", () => {
    assert.equal(divide(-10, 2), -5);
    assert.equal(divide(10, -2), -5);
    assert.equal(divide(-10, -2), 5);
    assert.equal(divide(5, 2), 2.5);
});

test("divide throws an error on division by zero", () => {
    assert.throws(() => divide(1, 0), {
        message: "Cannot divide by zero",
    });
});
