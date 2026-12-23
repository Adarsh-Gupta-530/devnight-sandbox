function validateNumber(n) {
    if (typeof n !== "number" || Number.isNaN(n) || !Number.isFinite(n)) {
        throw new TypeError("Invalid input: arguments must be finite numbers");
    }
}

function add(a, b) {
    validateNumber(a);
    validateNumber(b);
    return a + b;
}

function subtract(a, b) {
    validateNumber(a);
    validateNumber(b);
    return a - b;
}

function multiply(a, b) {
    validateNumber(a);
    validateNumber(b);
    return a * b;
}

function divide(a, b) {
    validateNumber(a);
    validateNumber(b);
    if (b === 0) {
        throw new Error("Cannot divide by zero");
    }
    return a / b;
}

module.exports = { add, subtract, multiply, divide };
