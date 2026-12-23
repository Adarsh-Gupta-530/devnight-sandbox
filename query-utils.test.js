const assert = require("node:assert/strict");
const test = require("node:test");
const {
    paginate,
    filter,
    search,
    sort,
    getPaginationMetadata,
    processQuery
} = require("./query-utils");

const sampleData = [
    { id: 1, name: "Alice Smith", role: "admin", age: 30 },
    { id: 2, name: "Bob Jones", role: "user", age: 25 },
    { id: 3, name: "Charlie Brown", role: "user", age: 35 },
    { id: 4, name: "Diana Prince", role: "admin", age: 28 },
    { id: 5, name: "Eve Adams", role: "moderator", age: 22 }
];

test("paginate handles normal, missing, boundary and invalid parameters", () => {
    // Normal
    assert.deepEqual(paginate({ page: "2", limit: "2" }), { page: 2, limit: 2, offset: 2 });
    // Defaults & invalid / negative / non-numeric
    assert.deepEqual(paginate({}), { page: 1, limit: 10, offset: 0 });
    assert.deepEqual(paginate({ page: "-5", limit: "0" }), { page: 1, limit: 10, offset: 0 });
    assert.deepEqual(paginate({ page: "abc", limit: "xyz" }), { page: 1, limit: 10, offset: 0 });
    // Max limit constraint
    assert.deepEqual(paginate({ limit: "500" }, { maxLimit: 50 }), { page: 1, limit: 50, offset: 0 });
});

test("filter filters data by exact match and ignores empty/undefined values", () => {
    const res = filter(sampleData, { role: "admin", age: undefined, name: "" });
    assert.equal(res.length, 2);
    assert.equal(res[0].name, "Alice Smith");
    assert.equal(res[1].name, "Diana Prince");
});

test("search searches data across specified fields case-insensitively", () => {
    const res = search(sampleData, "brown", ["name", "role"]);
    assert.equal(res.length, 1);
    assert.equal(res[0].name, "Charlie Brown");

    // Invalid search term or empty fields returns data unchanged
    assert.deepEqual(search(sampleData, "", ["name"]), sampleData);
    assert.deepEqual(search(sampleData, "test", []), sampleData);
});

test("sort sorts data ascending and descending, and validates allowed fields", () => {
    const sortedAsc = sort(sampleData, "age", "asc");
    assert.equal(sortedAsc[0].age, 22);
    assert.equal(sortedAsc[4].age, 35);

    const sortedDesc = sort(sampleData, "age", "desc");
    assert.equal(sortedDesc[0].age, 35);
    assert.equal(sortedDesc[4].age, 22);

    // Allowed fields validation
    assert.doesNotThrow(() => sort(sampleData, "name", "asc", ["name", "age"]));
    assert.throws(() => sort(sampleData, "role", "asc", ["name", "age"]), /Invalid sort field/);
});

test("getPaginationMetadata computes correct standard metadata", () => {
    const meta = getPaginationMetadata(25, 2, 10);
    assert.deepEqual(meta, {
        totalItems: 25,
        itemCount: 10,
        itemsPerPage: 10,
        currentPage: 2,
        totalPages: 3,
        hasNextPage: true,
        hasPrevPage: true
    });
});

test("processQuery integrates filtering, searching, sorting, and pagination", () => {
    const query = {
        role: "user",
        search: "b",
        sortBy: "age",
        sortOrder: "asc",
        page: "1",
        limit: "5"
    };

    const options = {
        searchFields: ["name", "role"],
        allowedSortFields: ["age", "name"]
    };

    const result = processQuery(sampleData, query, options);
    assert.equal(result.meta.totalItems, 2); // Bob Jones (25) and Charlie Brown (35) both contain 'b' (Bob, Brown) and role 'user'
    assert.equal(result.data.length, 2);
    assert.equal(result.data[0].name, "Bob Jones");
});
