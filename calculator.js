/**
 * Calculator module with basic arithmetic operations, input validation,
 * performance caching for heavy computations, and robust error handling.
 */

const cache = new Map();

function validateNumbers(...args) {
    for (const arg of args) {
        if (typeof arg !== "number" || Number.isNaN(arg)) {
            throw new TypeError("Inputs must be valid numbers");
        }
    }
}

function add(a, b) {
    validateNumbers(a, b);
    return a + b;
}

function subtract(a, b) {
    validateNumbers(a, b);
    return a - b;
}

function multiply(a, b) {
    validateNumbers(a, b);
    return a * b;
}

function divide(a, b) {
    validateNumbers(a, b);
    if (b === 0) {
        throw new Error("Cannot divide by zero");
    }
    return a / b;
}

/**
 * Computes power with memoization cache for performance optimization.
 */
function power(base, exponent) {
    validateNumbers(base, exponent);
    const key = `${base}:${exponent}`;
    if (cache.has(key)) {
        return cache.get(key);
    }
    const result = Math.pow(base, exponent);
    cache.set(key, result);
    return result;
}

function clearCache() {
    cache.clear();
}

module.exports = { add, subtract, multiply, divide, power, clearCache };
