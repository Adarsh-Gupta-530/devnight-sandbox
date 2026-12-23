const assert = require("node:assert/strict");
const test = require("node:test");
const { add, subtract, multiply, divide, power, clearCache } = require("./calculator");

test("add returns the sum", () => {
    assert.equal(add(2, 3), 5);
});

test("add throws on invalid input", () => {
    assert.throws(() => add(2, "3"), TypeError);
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

test("divide returns the quotient for 10 and 2", () => {
    assert.equal(divide(10, 2), 5);
});

test("divide throws an error on division by zero", () => {
    assert.throws(() => divide(1, 0), {
        message: "Cannot divide by zero",
    });
});

test("power returns correct exponentiation and uses cache", () => {
    clearCache();
    assert.equal(power(2, 3), 8);
    assert.equal(power(2, 3), 8); // hits cache
});

test("power throws on invalid input", () => {
    assert.throws(() => power("2", 3), TypeError);
});
