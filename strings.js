function capitalize(text) {
    if (!text) return "";
    return text
        .split(" ")
        .map(word => {
            if (!word) return "";
            return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
        })
        .join(" ");
}

function isPalindrome(text) {
    if (!text) return true;
    const cleaned = text.toLowerCase().replace(/[^a-z0-9]/g, "");
    const reversed = cleaned.split("").reverse().join("");
    return cleaned === reversed;
}

module.exports = { capitalize, isPalindrome };
