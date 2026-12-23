function parseDate(str) {
    if (typeof str !== "string") {
        throw new Error("Invalid date format");
    }
    const match = str.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) {
        throw new Error("Invalid date format");
    }
    const year = parseInt(match[1], 10);
    const month = parseInt(match[2], 10);
    const day = parseInt(match[3], 10);

    const date = new Date(Date.UTC(year, month - 1, day));
    if (
        date.getUTCFullYear() !== year ||
        date.getUTCMonth() !== month - 1 ||
        date.getUTCDate() !== day
    ) {
        throw new Error("Invalid date");
    }
    return date;
}

function daysBetween(a, b) {
    const dateA = parseDate(a);
    const dateB = parseDate(b);
    const diffTime = dateB.getTime() - dateA.getTime();
    return Math.round(diffTime / (1000 * 60 * 60 * 24));
}

module.exports = {
    daysBetween,
};
