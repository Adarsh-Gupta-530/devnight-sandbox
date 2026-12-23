const assert = require("node:assert/strict");
const test = require("node:test");
const { add, subtract, multiply, divide } = require("./calculator");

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

test("divide returns the quotient for 10 and 2", () => {
    assert.equal(divide(10, 2), 5);
});

test("divide throws an error on division by zero", () => {
    assert.throws(() => divide(1, 0), {
        message: "Cannot divide by zero",
    });
});

test("add throws TypeError on invalid input", () => {
    assert.throws(() => add("2", 3), TypeError);
    assert.throws(() => add(2, NaN), TypeError);
    assert.throws(() => add(null, 3), TypeError);
});

test("subtract throws TypeError on invalid input", () => {
    assert.throws(() => subtract(5, "3"), TypeError);
});

test("multiply throws TypeError on invalid input", () => {
    assert.throws(() => multiply(undefined, 3), TypeError);
});

test("divide throws TypeError on invalid input", () => {
    assert.throws(() => divide(10, {}), TypeError);
});
