function validateNumber(value, name) {
    if (value === undefined || value === null) {
        throw new Error(`Missing required parameter: ${name}`);
    }
    const num = Number(value);
    if (Number.isNaN(num)) {
        throw new Error(`Invalid parameter: ${name} must be a number`);
    }
    return num;
}

function validateInputs(a, b) {
    return [validateNumber(a, 'a'), validateNumber(b, 'b')];
}

function add(a, b) {
    const [numA, numB] = validateInputs(a, b);
    return numA + numB;
}

function subtract(a, b) {
    const [numA, numB] = validateInputs(a, b);
    return numA - numB;
}

function multiply(a, b) {
    const [numA, numB] = validateInputs(a, b);
    return numA * numB;
}

function divide(a, b) {
    const [numA, numB] = validateInputs(a, b);
    if (numB === 0) {
        throw new Error("Cannot divide by zero");
    }
    return numA / numB;
}

module.exports = { add, subtract, multiply, divide, validateNumber, validateInputs };
