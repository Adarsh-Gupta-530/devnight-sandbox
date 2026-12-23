const assert = require("node:assert/strict");
const test = require("node:test");
const { add, subtract, multiply, divide, validateNumber } = require("./calculator");

test("add returns the sum", () => {
    assert.equal(add(2, 3), 5);
});

test("add handles string numbers via validation sanitization", () => {
    assert.equal(add("2", "3"), 5);
});

test("add throws on invalid inputs", () => {
    assert.throws(() => add("abc", 3), {
        message: "Invalid parameter: a must be a number",
    });
    assert.throws(() => add(null, 3), {
        message: "Missing required parameter: a",
    });
});

test("subtract returns the difference", () => {
    assert.equal(subtract(5, 3), 2);
});

test("subtract throws on invalid inputs", () => {
    assert.throws(() => subtract(5, undefined), {
        message: "Missing required parameter: b",
    });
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

test("validateNumber validates and sanitizes correctly", () => {
    assert.equal(validateNumber("123", "x"), 123);
    assert.throws(() => validateNumber(undefined, "x"), /Missing required parameter/);
    assert.throws(() => validateNumber("not-a-number", "x"), /Invalid parameter/);
});
