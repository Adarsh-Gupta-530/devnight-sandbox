const assert = require("node:assert/strict");
const test = require("node:test");
const { capitalize, isPalindrome } = require("./strings");

test("capitalize capitalizes the first letter of each word", () => {
    assert.equal(capitalize("hello world"), "Hello World");
    assert.equal(capitalize("javascript is awesome"), "Javascript Is Awesome");
    assert.equal(capitalize(""), "");
});

test("isPalindrome checks if a string reads the same forwards and backwards ignoring case and spaces", () => {
    assert.equal(isPalindrome("Never odd or even"), true);
    assert.equal(isPalindrome("racecar"), true);
    assert.equal(isPalindrome("hello"), false);
    assert.equal(isPalindrome("A man, a plan, a canal: Panama"), true);
});
