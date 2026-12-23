const assert = require("node:assert/strict");
const test = require("node:test");
const http = require("node:http");
const { add, subtract, multiply, divide } = require("./calculator");

// Mock simple API server / router for testing API integration, auth, database operations, validation, error responses, and concurrency.
class MockDatabase {
    constructor() {
        this.store = new Map();
        this.nextId = 1;
    }
    async create(data) {
        // simulate DB delay
        await new Promise((r) => setTimeout(r, 5));
        const id = this.nextId++;
        const record = { id, ...data };
        this.store.set(id, record);
        return record;
    }
    async read(id) {
        await new Promise((r) => setTimeout(r, 2));
        if (!this.store.has(id)) {
            throw new Error("Record not found");
        }
        return this.store.get(id);
    }
    async list() {
        await new Promise((r) => setTimeout(r, 3));
        return Array.from(this.store.values());
    }
    async clear() {
        this.store.clear();
        this.nextId = 1;
    }
}

function createServer(db) {
    return http.createServer(async (req, res) => {
        try {
            const url = new URL(req.url, `http://${req.headers.host}`);
            const path = url.pathname;

            // Authentication check for protected routes
            if (path.startsWith("/api/protected") || path.startsWith("/api/items")) {
                const authHeader = req.headers["authorization"];
                if (!authHeader || authHeader !== "Bearer valid-token") {
                    res.writeHead(401, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ error: "Unauthorized" }));
                    return;
                }
            }

            if (path === "/api/health") {
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ status: "ok" }));
            } else if (path === "/api/calc") {
                const op = url.searchParams.get("op");
                const a = parseFloat(url.searchParams.get("a"));
                const b = parseFloat(url.searchParams.get("b"));

                if (isNaN(a) || isNaN(b)) {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ error: "Invalid numeric parameters a and b" }));
                    return;
                }

                let result;
                if (op === "add") result = add(a, b);
                else if (op === "subtract") result = subtract(a, b);
                else if (op === "multiply") result = multiply(a, b);
                else if (op === "divide") {
                    try {
                        result = divide(a, b);
                    } catch (err) {
                        res.writeHead(400, { "Content-Type": "application/json" });
                        res.end(JSON.stringify({ error: err.message }));
                        return;
                    }
                } else {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ error: "Unsupported operation" }));
                    return;
                }

                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ result }));
            } else if (path === "/api/items" && req.method === "POST") {
                let body = "";
                for await (const chunk of req) body += chunk;
                let data;
                try {
                    data = JSON.parse(body);
                } catch {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ error: "Invalid JSON body" }));
                    return;
                }

                if (!data.name || typeof data.name !== "string" || data.name.trim() === "") {
                    res.writeHead(422, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ error: "Validation failed: name is required and must be a non-empty string" }));
                    return;
                }

                const record = await db.create({ name: data.name.trim() });
                res.writeHead(201, { "Content-Type": "application/json" });
                res.end(JSON.stringify(record));
            } else if (path === "/api/items" && req.method === "GET") {
                const items = await db.list();
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify(items));
            } else if (path.startsWith("/api/items/") && req.method === "GET") {
                const id = parseInt(path.split("/").pop(), 10);
                try {
                    const record = await db.read(id);
                    res.writeHead(200, { "Content-Type": "application/json" });
                    res.end(JSON.stringify(record));
                } catch (err) {
                    res.writeHead(404, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ error: err.message }));
                }
            } else {
                res.writeHead(404, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ error: "Not Found" }));
            }
        } catch (err) {
            res.writeHead(500, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ error: "Internal Server Error", message: err.message }));
        }
    });
}

// Integration & E2E Tests
test("API Integration & E2E test suite", async (t) => {
    const db = new MockDatabase();
    const server = createServer(db);

    await new Promise((resolve) => server.listen(0, resolve));
    const port = server.address().port;
    const baseUrl = `http://127.0.0.1:${port}`;

    t.after(async () => {
        await new Promise((resolve) => server.close(resolve));
    });

    await t.test("Health check endpoint", async () => {
        const res = await fetch(`${baseUrl}/api/health`);
        assert.equal(res.status, 200);
        const data = await res.json();
        assert.deepEqual(data, { status: "ok" });
    });

    await t.test("Authentication workflows - unauthorized request fails", async () => {
        const res = await fetch(`${baseUrl}/api/items`);
        assert.equal(res.status, 401);
        const data = await res.json();
        assert.equal(data.error, "Unauthorized");
    });

    await t.test("Authentication workflows - authorized request succeeds", async () => {
        const res = await fetch(`${baseUrl}/api/items`, {
            headers: { Authorization: "Bearer valid-token" },
        });
        assert.equal(res.status, 200);
        const data = await res.json();
        assert.deepEqual(data, []);
    });

    await t.test("Database operations and CRUD workflow", async () => {
        await db.clear();

        // Create item via POST API
        const createRes = await fetch(`${baseUrl}/api/items`, {
            method: "POST",
            headers: {
                Authorization: "Bearer valid-token",
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ name: "Integration Test Item" }),
        });
        assert.equal(createRes.status, 201);
        const created = await createRes.json();
        assert.equal(created.id, 1);
        assert.equal(created.name, "Integration Test Item");

        // Read item via GET API
        const getRes = await fetch(`${baseUrl}/api/items/1`, {
            headers: { Authorization: "Bearer valid-token" },
        });
        assert.equal(getRes.status, 200);
        const item = await getRes.json();
        assert.deepEqual(item, created);

        // List items
        const listRes = await fetch(`${baseUrl}/api/items`, {
            headers: { Authorization: "Bearer valid-token" },
        });
        assert.equal(listRes.status, 200);
        const list = await listRes.json();
        assert.equal(list.length, 1);
        assert.deepEqual(list[0], created);
    });

    await t.test("Validation and error response tests", async () => {
        // Missing name validation (422)
        const valRes = await fetch(`${baseUrl}/api/items`, {
            method: "POST",
            headers: {
                Authorization: "Bearer valid-token",
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ name: "" }),
        });
        assert.equal(valRes.status, 422);
        const valData = await valRes.json();
        assert.ok(valData.error.includes("Validation failed"));

        // Invalid JSON body (400)
        const jsonRes = await fetch(`${baseUrl}/api/items`, {
            method: "POST",
            headers: {
                Authorization: "Bearer valid-token",
                "Content-Type": "application/json",
            },
            body: "invalid-json",
        });
        assert.equal(jsonRes.status, 400);
        const jsonData = await jsonRes.json();
        assert.equal(jsonData.error, "Invalid JSON body");

        // Not found error (404)
        const nfRes = await fetch(`${baseUrl}/api/items/999`, {
            headers: { Authorization: "Bearer valid-token" },
        });
        assert.equal(nfRes.status, 404);
        const nfData = await nfRes.json();
        assert.equal(nfData.error, "Record not found");
    });

    await t.test("Calculator integration workflow with parameters", async () => {
        const res = await fetch(`${baseUrl}/api/calc?op=add&a=10&b=5`);
        assert.equal(res.status, 200);
        const data = await res.json();
        assert.equal(data.result, 15);

        // Division by zero error response
        const divRes = await fetch(`${baseUrl}/api/calc?op=divide&a=10&b=0`);
        assert.equal(divRes.status, 400);
        const divData = await divRes.json();
        assert.equal(divData.error, "Cannot divide by zero");
    });

    await t.test("Concurrent requests and race condition testing", async () => {
        await db.clear();

        // Fire 20 concurrent creation requests
        const requests = Array.from({ length: 20 }, (_, i) =>
            fetch(`${baseUrl}/api/items`, {
                method: "POST",
                headers: {
                    Authorization: "Bearer valid-token",
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ name: `Concurrent Item ${i + 1}` }),
            })
        );

        const responses = await Promise.all(requests);
        for (const res of responses) {
            assert.equal(res.status, 201);
        }

        const listRes = await fetch(`${baseUrl}/api/items`, {
            headers: { Authorization: "Bearer valid-token" },
        });
        assert.equal(listRes.status, 200);
        const items = await listRes.json();
        assert.equal(items.length, 20);
    });
});
