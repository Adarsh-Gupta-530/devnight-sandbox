const assert = require("node:assert/strict");
const test = require("node:test");
const { daysBetween } = require("./dates");

test("daysBetween calculates days between dates correctly", () => {
    assert.equal(daysBetween("2026-01-01", "2026-01-31"), 30);
});

test("daysBetween handles leap years correctly", () => {
    assert.equal(daysBetween("2028-02-28", "2028-03-01"), 2);
});

test("daysBetween returns negative or reversed difference if b is before a", () => {
    assert.equal(daysBetween("2026-01-31", "2026-01-01"), -30);
});

test("daysBetween throws error on invalid date string format", () => {
    assert.throws(() => {
        daysBetween("2026/01/01", "2026-01-31");
    });
    assert.throws(() => {
        daysBetween("2026-01-01", "not-a-date");
    });
});

test("daysBetween throws error on invalid calendar dates", () => {
    assert.throws(() => {
        daysBetween("2026-02-29", "2026-03-01");
    });
    assert.throws(() => {
        daysBetween("2026-01-01", "2026-13-01");
    });
});
