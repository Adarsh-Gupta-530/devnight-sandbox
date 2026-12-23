const assert = require("node:assert/strict");
const test = require("node:test");
const { add, subtract } = require("./calculator");

test("add returns the sum", () => {
    assert.equal(add(2, 3), 5);
});

test("add throws TypeError for non-number inputs", () => {
    assert.throws(() => add("2", 3), TypeError, "Inputs must be numbers");
    assert.throws(() => add(2, "3"), TypeError, "Inputs must be numbers");
    assert.throws(() => add(null, 3), TypeError, "Inputs must be numbers");
});

test("subtract returns the difference", () => {
    assert.equal(subtract(5, 3), 2);
});
